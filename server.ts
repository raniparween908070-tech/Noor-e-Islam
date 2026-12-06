/**
 * Full-stack Express server for Noor-e-Hikmah (server.ts)
 * Mirrors Cloudflare Worker API routes for local development & preview.
 */

import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.resolve(__dirname, 'data_store.json');

const initialStoriesIndex = [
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

const initialStoryBodies = {
  "patience-of-ayub": {
    id: "patience-of-ayub",
    title: "The Unwavering Patience of Prophet Ayyub (Job)",
    category: "Prophets",
    excerpt: "An inspiring account of profound trials, immense physical suffering, and absolute steadfast trust in Allah's divine mercy.",
    readTime: "7 min read",
    publishedAt: "2026-01-15",
    status: "published",
    content: `In the annals of human history, few trials match the legendary tests bestowed upon Prophet Ayyub (Job), peace be upon him. A man of immense wealth, sprawling lands, numerous livestock, and a blessed righteous family, Ayyub was known throughout the region not only for his prosperity but for his exceptional gratitude, generosity, and steadfast devotion to Allah SWT.\n\n### The Test of Loss\n\nAllah SWT tested Prophet Ayyub by taking away everything he held dear in the worldly realm. First, his vast wealth vanished through a series of sudden calamities. Then, his beloved children—whom he cherished deeply—perished when their home collapsed during a severe storm. Despite these devastating blows, Ayyub (AS) did not utter a single word of complaint or despair. Instead, he fell into prostration, whispering, "The Lord has given, and the Lord has taken away. Blessed be the name of Allah."\n\n### The Trial of Health\n\nYet, the trials did not end there. Ayyub was afflicted with a severe, debilitating illness that consumed his entire body, leaving him in agonizing pain for years. His friends and community slowly distanced themselves, unable to bear witnessing his condition, with only his devoted, faithful wife remaining by his side, nursing him day and night with immense patience and love.\n\nThroughout this grueling ordeal, Ayyub's tongue remained perpetually moist with the remembrance of Allah. When Satan whispered doubts or pain overwhelmed him, he turned entirely to his Creator with complete humility.\n\n### The Divine Relief\n\nAs recorded in Surah Al-Anbiya and Surah Sad, when Ayyub finally cried out to his Lord, saying, "Indeed, adversity has touched me, and you are the Most Merciful of the merciful," Allah's immense mercy surged forth.\n\nAllah commanded him: "Strike [the ground] with your foot: this is a [spring of] water for a cool bath and a drink." As Ayyub obeyed, a cool, healing spring gushed forth. He washed in it and drank from it, and instantly, his health was restored—stronger, more vibrant, and healthier than ever before. Allah also doubled his wealth and blessed him with a new family, rewarding his unshakeable patience (Sabr) manifold.\n\n### Lessons for the Believer\n\n1. Patience (Sabr) is not merely enduring hardship, but doing so without resentment or complaint against divine decree.\n2. True faith shines brightest when worldly comforts are stripped away.\n3. Relief (Faraj) always follows genuine hardship when coupled with sincere reliance upon Allah.`
  },
  "abu-bakr-generosity": {
    id: "abu-bakr-generosity",
    title: "Abu Bakr As-Siddiq and the Midnight Charity",
    category: "Sahaba",
    excerpt: "How the truthful companion secretly tended to the blind and elderly widow under the cover of night, teaching us true sincerity.",
    readTime: "6 min read",
    publishedAt: "2026-01-18",
    status: "published",
    content: `Abu Bakr As-Siddiq, the closest companion of the Prophet Muhammad (PBUH) and the first Caliph of Islam, was renowned for his unmatched generosity, gentle heart, and profound fear of Allah. Among the many hidden acts of righteousness he performed, his secret nocturnal charity stands out as a lighthouse of pure intention (Ikhlas).\n\n### The Mysterious Benefactor\n\nIn the outskirts of Medina, an elderly, blind, and frail woman lived alone in a modest, crumbling hut. Every single morning, she would wake up to find her modest home meticulously swept, fresh water drawn and placed in her pitchers, and simple meals prepared for her needs. She had no idea who her mysterious benefactor was, but she prayed fervently for them every single day.\n\nMeanwhile, Umar ibn Al-Khattab, who constantly sought to emulate Abu Bakr in acts of goodness, noticed Abu Bakr frequently slipping out of the city under the cover of darkness. Intrigued and determined to discover where Abu Bakr went every night, Umar decided to follow him quietly.\n\n### Umar's Discovery\n\nUmar watched in silent amazement as Abu Bakr walked stealthily to the blind woman's home. He observed the great leader sweeping the floors, tidying the humble dwelling, checking on her provisions, and leaving before dawn broke, making absolute sure no one saw him.\n\nOverwhelmed with emotion, Umar approached Abu Bakr later and said, "O Abu Bakr! You exhaust yourself every night for this old woman, and you keep your deeds so hidden."\n\nAbu Bakr turned to Umar with tears in his eyes and replied with words that echo through the centuries: "O Umar, what does it matter if no one sees us, as long as the Lord of the Worlds sees us? I only seek the pleasure of Allah."\n\n### Key Takeaways\n\n* Sincerity means performing good deeds for the sake of Allah alone, independent of praise or applause from people.\n* True leadership is rooted in humble service to the most vulnerable in society.`
  },
  "power-of-ikhlas": {
    id: "power-of-ikhlas",
    title: "The Merchant and the Hidden Sincerity",
    category: "Moral Hikmah",
    excerpt: "A timeless parable about intention (Niyyah), purity of heart, and why deeds are judged solely by what is inside the chest.",
    readTime: "5 min read",
    publishedAt: "2026-01-20",
    status: "published",
    content: `In a bustling merchant town, there lived a prosperous trader named Tariq who was famous throughout the city for his magnificent donations to charity. Whenever funds were needed for building a well, supporting orphans, or feeding travelers, Tariq's name was always at the top of the donor scroll in bold calligraphy.\n\nThe townspeople praised his generosity to no end, calling him the pillar of charity. Yet, deep inside his heart, Tariq felt a quiet unease. He wondered if his immense donations were truly for the sake of Allah or if a subtle whisper of pride (Riya) had crept into his soul.\n\n### The Wise Elder's Test\n\nSeeking guidance, Tariq visited a renowned scholar and spiritual mentor in the hills. He explained his dilemma: "Master, I give generously, yet I fear my heart loves the applause of the crowd more than the pleasure of my Creator."\n\nThe scholar smiled gently and gave him a simple test. "For the next three months, I want you to give all your charity entirely in secret. Do not let your right hand know what your left hand gives. Furthermore, when people praise your past donations, remain completely silent and attribute the praise to Allah without correcting them for your own glory."\n\n### The Transformation\n\nTariq followed the advice. In the beginning, it felt difficult; the ego craved recognition and public gratitude. But as weeks passed, a profound shift occurred within his spirit. Freed from the desire for human applause, his charity became a private, intimate conversation between his soul and Allah.\n\nHe experienced a sweetness in his worship (Ladhdhat al-Ibadah) that he had never known before. He realized that true wealth is not what is displayed in public squares, but what is treasured in secret sincerity.\n\n### Reflection\n\nAs the Prophet Muhammad (PBUH) taught: "Actions are judged by intentions, and every person will get what they intended."`
  },
  "covenants-of-prophet": {
    id: "covenants-of-prophet",
    title: "The Charter of Medina and Universal Harmony",
    category: "Islamic History",
    excerpt: "Examining the visionary leadership of Prophet Muhammad (PBUH) in establishing peace, justice, and community welfare.",
    readTime: "8 min read",
    publishedAt: "2026-02-01",
    status: "published",
    content: `When Prophet Muhammad (PBUH) migrated from Mecca to Yathrib—subsequently renamed Medina Al-Munawwarah—he stepped into a fractured society plagued by centuries of tribal warfare, blood feuds, and deep religious divisions among the Aws, Khazraj, Jewish tribes, and immigrant Muslims (Muhajirun).\n\n### A Masterpiece of Social Contract\n\nDemonstrating peerless statesmanship and divine wisdom, the Prophet (PBUH) drafted what is universally celebrated today as the Constitution of Medina (Sahifat al-Madina). This historic pact established a pluralistic civil society built on mutual cooperation, freedom of conscience, equal rights, and collective security.\n\nKey provisions of the charter included:\n1. **Religious Freedom:** All participating tribes—Muslim and non-Muslim alike—retained the freedom to practice their faith without interference.\n2. **Mutual Defense:** Medina was declared a sanctuary; all signatories agreed to defend the city unitedly against external aggression.\n3. **Rule of Law:** Blood feuds and tribal vengeance were abolished. Disputes were to be referred to Allah and His Messenger for fair arbitration.\n\n### Lasting Legacy\n\nThe Charter of Medina proved that diverse communities could live together peacefully under a just covenant of citizenship and human dignity long before modern constitutional democracies emerged.\n\n### Conclusion\n\nStudying Islamic history reminds us that true leadership builds bridges of dialogue, safeguards minority rights, and fosters community harmony.`
  },
  "respecting-parents": {
    id: "respecting-parents",
    title: "Uwais Al-Qarni: The Pride of Dutiful Sons",
    category: "Akhlaq",
    excerpt: "A heartwarming biographical glimpse of a blessed tabi'i whose immense devotion to his mother earned him the highest spiritual status.",
    readTime: "6 min read",
    publishedAt: "2026-02-10",
    status: "published",
    content: `During the golden era of Islam, a humble camel-herder lived in Yemen named Uwais Al-Qarni. Although he lived during the lifetime of the Prophet Muhammad (PBUH) and possessed absolute belief in his message, Uwais was unable to travel to Medina to meet the Prophet in person because of one supreme duty: taking care of his elderly, paralyzed mother.\n\n### The Greatest Honor\n\nDespite never meeting the Prophet in this world, the Prophet (PBUH) was well aware of Uwais's lofty spiritual station. The Messenger of Allah once told his companions: "There will come to you Uwais ibn Amir... He has a white spot on his body [due to leprosy that was cured]. If you can ask him to pray for forgiveness for you, do so."\n\nUmar ibn Al-Khattab and Ali ibn Abi Talib frequently watched the pilgrims arriving from Yemen during the Hajj season, eagerly asking: "Is Uwais amongst you?"\n\nWhen Umar finally met Uwais years later, he immediately recognized him from the Prophet's description and asked him to invoke forgiveness for him. Uwais humbly demurred, preferring to remain unknown and unnoticed by worldly fame.\n\n### The Secret of His Greatness\n\nWhat elevated Uwais to such lofty heights among the saints of Islam was not wealth or political power, but his exquisite devotion, patience, and tender care for his mother. He placed her comfort and happiness above his own deepest desires, proving that honoring parents is among the fastest paths to the divine pleasure of Allah.\n\n### Reflection\n\nIn our fast-paced modern lives, let us never forget the immense blessings attached to serving and honoring our parents with kindness and gentleness.`
  }
};

const initialLegalPages = {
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

function loadStore() {
  if (!fs.existsSync(DATA_FILE)) {
    const store = {
      index: initialStoriesIndex,
      bodies: initialStoryBodies,
      pages: initialLegalPages,
      adminKey: "noor2026admin"
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
    return store;
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return { index: initialStoriesIndex, bodies: initialStoryBodies, pages: initialLegalPages, adminKey: "noor2026admin" };
  }
}

function saveStore(store: any) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/bootstrap', (req, res) => {
    const store = loadStore();
    const publishedStories = (store.index || []).filter((s: any) => s.status === 'published');
    res.json({
      stories: publishedStories,
      pages: store.pages
    });
  });

  app.get('/api/story/:id', (req, res) => {
    const store = loadStore();
    const id = req.params.id;
    const story = store.bodies[id];
    if (!story) {
      return res.status(404).json({ error: "Story not found" });
    }
    res.json(story);
  });

  app.post('/api/admin/verify', (req, res) => {
    const store = loadStore();
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
    const expectedKey = process.env.ADMIN_KEY || store.adminKey || "noor2026admin";

    if (!token || token !== expectedKey) {
      return res.status(401).json({ error: "Invalid Admin API Key" });
    }
    res.json({ success: true, message: "Authorized successfully" });
  });

  app.get('/api/admin/stories', (req, res) => {
    const store = loadStore();
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
    const expectedKey = process.env.ADMIN_KEY || store.adminKey || "noor2026admin";

    if (!token || token !== expectedKey) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    res.json({ stories: store.index || [] });
  });

  app.post('/api/admin/story', (req, res) => {
    const store = loadStore();
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
    const expectedKey = process.env.ADMIN_KEY || store.adminKey || "noor2026admin";

    if (!token || token !== expectedKey) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { id, title, category, excerpt, content, status } = req.body;
    if (!title || !category || !content) {
      return res.status(400).json({ error: "Title, category, and content are required" });
    }

    const storyId = id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.floor(Math.random() * 1000);
    const wordCount = content.trim().split(/\s+/).length;
    const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
    const readTime = `${readTimeMinutes} min read`;
    const publishedAt = new Date().toISOString().split('T')[0];
    const storyStatus = status === 'published' ? 'published' : 'draft';

    const fullStory = {
      id: storyId,
      title,
      category,
      excerpt: excerpt || content.substring(0, 140) + '...',
      content,
      wordCount,
      readTime,
      publishedAt,
      status: storyStatus
    };

    store.bodies[storyId] = fullStory;

    const summary = { id: storyId, title, category, excerpt: fullStory.excerpt, readTime, publishedAt, status: storyStatus };
    const existingIndex = store.index.findIndex((s: any) => s.id === storyId);
    if (existingIndex >= 0) {
      store.index[existingIndex] = summary;
    } else {
      store.index.unshift(summary);
    }

    saveStore(store);
    res.json({ success: true, story: summary });
  });

  app.delete('/api/admin/story/:id', (req, res) => {
    const store = loadStore();
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
    const expectedKey = process.env.ADMIN_KEY || store.adminKey || "noor2026admin";

    if (!token || token !== expectedKey) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const id = req.params.id;
    delete store.bodies[id];
    store.index = store.index.filter((s: any) => s.id !== id);

    saveStore(store);
    res.json({ success: true });
  });

  app.post('/api/admin/pages', (req, res) => {
    const store = loadStore();
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.substring(7) : null;
    const expectedKey = process.env.ADMIN_KEY || store.adminKey || "noor2026admin";

    if (!token || token !== expectedKey) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const pages = req.body;
    store.pages = pages;
    saveStore(store);

    res.json({ success: true, pages });
  });

  // Vite middleware in development
  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Noor-e-Hikmah server running on http://localhost:${PORT}`);
  });
}

startServer();
