/**
 * Noor-e-Hikmah - Cloudflare Worker Backend (worker.js)
 * KV Namespace: STORIES_KV
 * Secret Environment Variable: ADMIN_KEY
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // 1. GET /api/bootstrap - Public: Returns ONLY PUBLISHED stories index summaries & legal pages
      if (path === "/api/bootstrap" && request.method === "GET") {
        let indexData = await env.STORIES_KV.get("story_index", "json");
        if (!indexData) {
          indexData = getDefaultStoriesIndex();
          await env.STORIES_KV.put("story_index", JSON.stringify(indexData));
        }

        // Filter ONLY published stories for public users
        const publishedStories = indexData.filter((s) => s.status === "published");

        let pagesData = await env.STORIES_KV.get("legal_pages", "json");
        if (!pagesData) {
          pagesData = getDefaultLegalPages();
          await env.STORIES_KV.put("legal_pages", JSON.stringify(pagesData));
        }

        return jsonResponse({ stories: publishedStories, pages: pagesData }, 200, corsHeaders);
      }

      // 2. GET /api/story/:id - Public: Fetches full story body
      if (path.startsWith("/api/story/") && request.method === "GET") {
        const id = path.split("/")[3];
        if (!id) {
          return jsonResponse({ error: "Story ID is required" }, 400, corsHeaders);
        }

        const storyBody = await env.STORIES_KV.get(`story_body_${id}`, "json");
        if (!storyBody) {
          return jsonResponse({ error: "Story not found" }, 404, corsHeaders);
        }

        return jsonResponse(storyBody, 200, corsHeaders);
      }

      // 3. POST /api/admin/verify - Verifies Admin API Key
      if (path === "/api/admin/verify" && request.method === "POST") {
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

        let indexData = await env.STORIES_KV.get("story_index", "json") || getDefaultStoriesIndex();
        return jsonResponse({ stories: indexData }, 200, corsHeaders);
      }

      // 5. POST /api/admin/story - Admin: Create or update story (draft or published)
      if (path === "/api/admin/story" && request.method === "POST") {
        if (!verifyAuth(request, env.ADMIN_KEY)) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        const data = await request.json();
        const { id, title, category, excerpt, content, status } = data;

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
        };

        await env.STORIES_KV.put(`story_body_${storyId}`, JSON.stringify(fullStory));

        let indexData = await env.STORIES_KV.get("story_index", "json") || [];
        const existingIndex = indexData.findIndex((s) => s.id === storyId);
        const summary = {
          id: storyId,
          title,
          category,
          excerpt: fullStory.excerpt,
          readTime,
          publishedAt,
          status: storyStatus,
        };

        if (existingIndex >= 0) {
          indexData[existingIndex] = summary;
        } else {
          indexData.unshift(summary);
        }

        await env.STORIES_KV.put("story_index", JSON.stringify(indexData));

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

        await env.STORIES_KV.delete(`story_body_${id}`);

        let indexData = await env.STORIES_KV.get("story_index", "json") || [];
        indexData = indexData.filter((s) => s.id !== id);
        await env.STORIES_KV.put("story_index", JSON.stringify(indexData));

        return jsonResponse({ success: true }, 200, corsHeaders);
      }

      // 7. POST /api/admin/pages - Admin: Save legal pages
      if (path === "/api/admin/pages" && request.method === "POST") {
        if (!verifyAuth(request, env.ADMIN_KEY)) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        const pages = await request.json();
        await env.STORIES_KV.put("legal_pages", JSON.stringify(pages));

        return jsonResponse({ success: true, pages }, 200, corsHeaders);
      }

      return jsonResponse({ error: "Not Found" }, 404, corsHeaders);

    } catch (err) {
      return jsonResponse({ error: err.message || "Internal Server Error" }, 500, corsHeaders);
    }
  }
};

function verifyAuth(request, adminKey) {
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
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") + "-" + Math.floor(Math.random() * 1000);
}

function getDefaultStoriesIndex() {
  return [
    {
      id: "patience-of-ayub",
      title: "The Unwavering Patience of Prophet Ayyub (Job)",
      category: "Prophets",
      excerpt: "An inspiring account of profound trials, immense physical suffering, and absolute steadfast trust in Allah's divine mercy.",
      readTime: "7 min read",
      publishedAt: "2026-01-15",
      status: "published"
    },
    {
      id: "abu-bakr-generosity",
      title: "Abu Bakr As-Siddiq and the Midnight Charity",
      category: "Sahaba",
      excerpt: "How the truthful companion secretly tended to the blind and elderly widow under the cover of night, teaching us true sincerity.",
      readTime: "6 min read",
      publishedAt: "2026-01-18",
      status: "published"
    },
    {
      id: "power-of-ikhlas",
      title: "The Merchant and the Hidden Sincerity",
      category: "Moral Hikmah",
      excerpt: "A timeless parable about intention (Niyyah), purity of heart, and why deeds are judged solely by what is inside the chest.",
      readTime: "5 min read",
      publishedAt: "2026-01-20",
      status: "published"
    },
    {
      id: "covenants-of-prophet",
      title: "The Charter of Medina and Universal Harmony",
      category: "Islamic History",
      excerpt: "Examining the visionary leadership of Prophet Muhammad (PBUH) in establishing peace, justice, and community welfare.",
      readTime: "8 min read",
      publishedAt: "2026-02-01",
      status: "published"
    },
    {
      id: "respecting-parents",
      title: "Uwais Al-Qarni: The Pride of Dutiful Sons",
      category: "Akhlaq",
      excerpt: "A heartwarming biographical glimpse of a blessed tabi'i whose immense devotion to his mother earned him the highest spiritual status.",
      readTime: "6 min read",
      publishedAt: "2026-02-10",
      status: "published"
    }
  ];
}

function getDefaultLegalPages() {
  return {
    about: {
      title: "About Noor-e-Hikmah",
      content: "Noor-e-Hikmah (Light of Wisdom) is a dedicated digital sanctuary for authentic Islamic stories, biographical accounts of the Prophets and Sahaba, moral fables (Hikmah), and character-building (Akhlaq) insights. Designed for mobile readers and APK wrappers, our mission is to illuminate hearts with timeless Islamic wisdom, fostering reflection, gratitude, and spiritual growth in daily life."
    },
    contact: {
      title: "Contact Us",
      content: "We welcome your feedback, story contributions, questions, and collaboration inquiries. Reach out to our editorial team at support@noorehikmah.app or via our official community portals. May Allah bless your efforts in spreading knowledge."
    },
    privacy: {
      title: "Privacy Policy",
      content: "Noor-e-Hikmah respects your personal privacy. We do not collect invasive personal tracking data. Any bookmarks, reading history, or preferences are stored securely on your local device (localStorage). Admin authentication keys are handled securely and never exposed."
    },
    disclaimer: {
      title: "Disclaimer",
      content: "All stories and historical narratives are curated from authentic Islamic scholarly traditions and classical texts. While every effort is made to maintain factual accuracy, readers are encouraged to consult qualified scholars for detailed jurisprudence and theological verdicts."
    },
    terms: {
      title: "Terms and Conditions",
      content: "By using the Noor-e-Hikmah app or web portal, you agree to use our curated content for personal, educational, and spiritual enrichment. Reproduction of full stories for commercial distribution requires prior authorization."
    }
  };
}
