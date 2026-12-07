/**
 * Ummat-e-Nabi / Noor-e-Hikmah - Cloudflare Worker Backend (worker.js)
 * Primary KV Binding: PAGES_KV (with STORIES_KV fallback)
 */

function getKV(env) {
  return env.PAGES_KV || env.STORIES_KV;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const kv = getKV(env);

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // 0. GET / POST /api/data - Full site state (all 63 boxes topics, stories, legal) in KV
      if (path === "/api/data") {
        if (!kv) {
          return jsonResponse({ error: "KV namespace binding (PAGES_KV) not found" }, 500, corsHeaders);
        }

        if (request.method === "GET") {
          const saved = await kv.get("ummat_site_data", "json");
          return jsonResponse(
            saved || { topics: {}, stories: [], legal: getDefaultLegalPages() },
            200,
            corsHeaders
          );
        }

        if (request.method === "POST") {
          const payload = await request.json();
          const cleanData = {
            topics: payload && typeof payload.topics === "object" && payload.topics !== null ? payload.topics : {},
            stories: Array.isArray(payload?.stories) ? payload.stories : [],
            legal: payload && typeof payload.legal === "object" && payload.legal !== null ? payload.legal : getDefaultLegalPages(),
          };
          await kv.put("ummat_site_data", JSON.stringify(cleanData));
          return jsonResponse({ success: true }, 200, corsHeaders);
        }
      }

      // 1. GET /api/bootstrap - Public: Returns published stories index summaries & legal pages
      if (path === "/api/bootstrap" && request.method === "GET") {
        if (!kv) {
          return jsonResponse({ stories: [], pages: getDefaultLegalPages() }, 200, corsHeaders);
        }

        let indexData = await kv.get("story_index", "json");
        if (!Array.isArray(indexData)) {
          indexData = [];
        }

        const publishedStories = indexData.filter((s) => s.status === "published");

        let pagesData = await kv.get("legal_pages", "json");
        if (!pagesData) {
          pagesData = getDefaultLegalPages();
        }

        return jsonResponse({ stories: publishedStories, pages: pagesData }, 200, corsHeaders);
      }

      // 2. GET /api/story/:id - Public: Fetches full story body
      if (path.startsWith("/api/story/") && request.method === "GET") {
        const id = path.split("/")[3];
        if (!id) {
          return jsonResponse({ error: "Story ID is required" }, 400, corsHeaders);
        }

        const storyBody = await kv.get(`story_body_${id}`, "json");
        if (!storyBody) {
          return jsonResponse({ error: "Story not found" }, 404, corsHeaders);
        }

        return jsonResponse(storyBody, 200, corsHeaders);
      }

      // 3. POST /api/admin/verify - Verifies Admin API Key (if ADMIN_KEY is set)
      if (path === "/api/admin/verify" && request.method === "POST") {
        if (!env.ADMIN_KEY) {
          return jsonResponse({ success: true, message: "Authorized" }, 200, corsHeaders);
        }
        const authHeader = request.headers.get("Authorization");
        const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;

        if (!token || token !== env.ADMIN_KEY) {
          return jsonResponse({ error: "Invalid Admin API Key" }, 401, corsHeaders);
        }

        return jsonResponse({ success: true, message: "Authorized successfully" }, 200, corsHeaders);
      }

      // 4. GET /api/admin/stories - Admin: Returns ALL stories (draft and published)
      if (path === "/api/admin/stories" && request.method === "GET") {
        if (!verifyAuth(request, env.ADMIN_KEY)) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        const indexData = (kv && (await kv.get("story_index", "json"))) || [];
        return jsonResponse({ stories: indexData }, 200, corsHeaders);
      }

      // 5. POST /api/admin/story - Admin: Create or update story (draft or published)
      if (path === "/api/admin/story" && request.method === "POST") {
        if (!verifyAuth(request, env.ADMIN_KEY)) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        const data = await request.json();
        const { id, title, category, excerpt, content, status, imageUrl } = data;

        if (!title || !category || !content) {
          return jsonResponse({ error: "Title, category, and content are required" }, 400, corsHeaders);
        }

        const storyId = id || generateId(title);
        const wordCount = content.trim().split(/\s+/).length;
        const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
        const readTime = `${readTimeMinutes} min read`;
        const publishedAt = new Date().toISOString().split("T")[0];
        const storyStatus = status === "published" ? "published" : "draft";

        const fullStory = {
          id: storyId,
          title,
          category,
          excerpt: excerpt || content.substring(0, 140) + "...",
          content,
          wordCount,
          readTime,
          publishedAt,
          status: storyStatus,
          imageUrl: imageUrl || undefined,
        };

        await kv.put(`story_body_${storyId}`, JSON.stringify(fullStory));

        let indexData = (await kv.get("story_index", "json")) || [];
        const existingIndex = indexData.findIndex((s) => s.id === storyId);
        const summary = {
          id: storyId,
          title,
          category,
          excerpt: fullStory.excerpt,
          readTime,
          publishedAt,
          status: storyStatus,
          imageUrl: imageUrl || undefined,
        };

        if (existingIndex >= 0) {
          indexData[existingIndex] = summary;
        } else {
          indexData.unshift(summary);
        }

        await kv.put("story_index", JSON.stringify(indexData));

        return jsonResponse({ success: true, story: summary }, 200, corsHeaders);
      }

      // 6. DELETE /api/admin/story/:id - Admin: Delete story
      if (path.startsWith("/api/admin/story/") && request.method === "DELETE") {
        if (!verifyAuth(request, env.ADMIN_KEY)) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        const id = path.split("/")[4];
        if (!id) {
          return jsonResponse({ error: "Story ID is required" }, 400, corsHeaders);
        }

        await kv.delete(`story_body_${id}`);

        let indexData = (await kv.get("story_index", "json")) || [];
        indexData = indexData.filter((s) => s.id !== id);
        await kv.put("story_index", JSON.stringify(indexData));

        return jsonResponse({ success: true }, 200, corsHeaders);
      }

      // 7. POST /api/admin/pages - Admin: Save legal pages
      if (path === "/api/admin/pages" && request.method === "POST") {
        if (!verifyAuth(request, env.ADMIN_KEY)) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        const pages = await request.json();
        await kv.put("legal_pages", JSON.stringify(pages));

        return jsonResponse({ success: true, pages }, 200, corsHeaders);
      }

      // Serve static frontend assets (Vite dist) for all other routes
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }

      return jsonResponse({ error: "Not Found" }, 404, corsHeaders);
    } catch (err) {
      return jsonResponse({ error: err.message || "Internal Server Error" }, 500, corsHeaders);
    }
  },
};

function verifyAuth(request, adminKey) {
  if (!adminKey) return true;
  const authHeader = request.headers.get("Authorization");
  const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
  return token && token === adminKey;
}

function jsonResponse(data, status = 200, corsHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json;charset=UTF-8",
      ...corsHeaders,
    },
  });
}

function generateId(title) {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Math.floor(Math.random() * 1000)
  );
}

function getDefaultLegalPages() {
  return {
    "about-us": {
      title: "About Us",
      content:
        "Authentic Islamic stories, duas, hadees, and reflections curated for mobile readers in a clean reading layout.",
    },
    "contact-us": {
      title: "Contact Us",
      content: "Reach out to our editorial team for feedback, story submissions, or inquiries.",
    },
    "privacy-policy": {
      title: "Privacy Policy",
      content:
        "Bookmarks and reading preferences are stored locally, while published content is served cleanly without invasive tracking.",
    },
    "terms-and-conditions": {
      title: "Terms and Conditions",
      content: "Content is provided for personal, educational, and spiritual reading.",
    },
    disclaimer: {
      title: "Disclaimer",
      content:
        "Consult qualified scholars for specific religious rulings and detailed jurisprudence.",
    },
  };
}
