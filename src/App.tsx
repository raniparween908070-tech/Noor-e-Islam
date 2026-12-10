import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen, Search, Bookmark, BookmarkCheck, Share2, Sun, Moon,
  Shield, Edit3, Save, X, ArrowLeft, CheckCircle2,
  LogOut, Clock, Calendar, ImagePlus, Home, Menu,
  ScrollText, Languages, HelpCircle, BookMarked, Landmark, Sparkles,
  Heart, Car, Activity, Eye, Smile, Compass, Sunrise, ShieldAlert,
  MoonStar, Utensils, Users, Baby, FileText, Crown,
  Globe, Layers, Rocket, Star, Flame, Droplets, Scale, Award, Send
} from 'lucide-react';

interface StoryItem {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  readTime: string;
  publishedAt: string;
  status: 'draft' | 'published';
  imageUrl?: string;
}

interface GridTile {
  id: string;
  title: string;
  section: string;
  iconKey: string;
}

interface TopicCard {
  id: string;
  subLabel: string;
  heading: string;
  narrator: string;
  bodyHindi: string;
  bodyRoman: string;
  reference: string;
}

type PostType = 'auto' | 'story' | 'quote' | 'dua' | 'hadees';

const WORKER_API_URL = 'https://noor-e-islam.mdsabbir1254783.workers.dev/api/islamic-ask';

const MAX_ISLAMIC_QUESTIONS = 2;
const ISLAMIC_Q_STORAGE_KEY = 'noor_e_islam_q_count_v1';

const WORLD_LANGS = [
  { code: '', label: 'Original' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'en', label: 'English' },
  { code: 'ur', label: 'اردو (Urdu)' },
  { code: 'ar', label: 'العربية (Arabic)' },
  { code: 'bn', label: 'বাংলা (Bengali)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'mr', label: 'मराठी (Marathi)' },
  { code: 'tr', label: 'Türkçe (Turkish)' },
  { code: 'id', label: 'Indonesia' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fa', label: 'فارسی' },
  { code: 'zh-CN', label: '中文' }
];

const CATEGORIES = ['All', 'Prophets', 'Sahaba', 'Moral Hikmah', 'Islamic History', 'Akhlaq', 'Quotes'];

const MENU_GROUPS: { heading: string; links: { label: string; topicId?: string; category?: string }[] }[] = [
  {
    heading: 'Duas',
    links: [
      { label: 'Safar ki Dua in Hindi', topicId: 'safar-dua' },
      { label: 'Humbistari ki Dua', topicId: 'humbistari-dua' },
      { label: 'Dard ki Dua', topicId: 'dard-dua' },
      { label: 'Nazar Utarne ki Dua', topicId: 'nazar-dua' },
      { label: 'Bechaini ki Dua', topicId: 'bechaini-dua' },
      { label: 'Sajde ki Dua', topicId: 'sajde-dua' }
    ]
  },
  {
    heading: 'Namaz',
    links: [
      { label: 'Azan ke Baad ki Dua', topicId: 'azan-dua' },
      { label: 'Namaz ka Tarika', topicId: 'namaz-tarika' },
      { label: 'Namaz ki Surah in Hindi', topicId: 'namaz-surah' },
      { label: 'Attahiyat Hindi mein', topicId: 'attahiyat-hindi' },
      { label: 'Darood Sharif Hindi mein', topicId: 'darood-sharif' },
      { label: 'Kalma in Hindi', topicId: 'kalma-hindi' }
    ]
  },
  {
    heading: 'Meaning & General',
    links: [
      { label: 'Munafiq meaning in hindi', topicId: 'munafiq-meaning' },
      { label: 'Inna lillahi wa inna ilayhi raji’un', topicId: 'inna-lillahi-meaning' },
      { label: 'Jazakallah Khair meaning', topicId: 'jazakallah-khair' },
      { label: 'Quran', topicId: 'quran-taruf' },
      { label: 'Hadees', topicId: 'hadees-hindi' },
      { label: 'Islamic Quiz', topicId: 'islamic-quiz' },
      { label: 'Articles', category: 'All' }
    ]
  }
];

const GRID_SECTIONS: { title: string; items: GridTile[] }[] = [
  {
    title: 'Quick Links',
    items: [
      { id: 'hadees-hindi', title: 'Hadees in Hindi', section: 'Quick Links', iconKey: 'scroll' },
      { id: 'hadees-roman', title: 'Hadees in Roman', section: 'Quick Links', iconKey: 'languages' },
      { id: 'islamic-quiz', title: 'Islamic Quiz', section: 'Quick Links', iconKey: 'help' },
      { id: 'quran-taruf', title: 'Quran ka Taruf', section: 'Quick Links', iconKey: 'book' },
      { id: 'azan-dua', title: 'Azan ke Baad Dua', section: 'Quick Links', iconKey: 'mosque' },
      { id: 'namaz-tarika', title: 'Namaz ka Tarika', section: 'Quick Links', iconKey: 'sparkles' },
      { id: 'namaz-surah', title: 'Namaz ki Surah', section: 'Quick Links', iconKey: 'bookmarked' },
      { id: 'attahiyat-hindi', title: 'Attahiyat Hindi', section: 'Quick Links', iconKey: 'scale' },
      { id: 'munafiq-meaning', title: 'Munafiq Meaning', section: 'Quick Links', iconKey: 'users' },
      { id: 'safar-dua', title: 'Safar ki Dua', section: 'Quick Links', iconKey: 'car' },
      { id: 'humbistari-dua', title: 'Humbistari Dua', section: 'Quick Links', iconKey: 'heart' },
      { id: 'dard-dua', title: 'Dard ki Dua', section: 'Quick Links', iconKey: 'activity' },
      { id: 'nazar-dua', title: 'Nazar Utarne ki Dua', section: 'Quick Links', iconKey: 'eye' },
      { id: 'darood-sharif', title: 'Darood Sharif', section: 'Quick Links', iconKey: 'award' },
      { id: 'kalma-hindi', title: 'Kalma in Hindi', section: 'Quick Links', iconKey: 'moonstar' },
      { id: 'jazakallah-khair', title: 'Jazakallah Khair', section: 'Quick Links', iconKey: 'smile' },
      { id: 'sajde-dua', title: 'Sajde ki Dua', section: 'Quick Links', iconKey: 'compass' },
      { id: 'subah-sham-dua', title: 'Subah aur Sham ki Duayein', section: 'Quick Links', iconKey: 'sunrise' }
    ]
  },
  {
    title: 'Additional Duas & Prayers',
    items: [
      { id: 'bechaini-dua', title: 'Bechaini ki Dua', section: 'Additional Duas & Prayers', iconKey: 'smile' },
      { id: 'darr-ghabrahat-dua', title: 'Darr aur Ghabrahat Dua', section: 'Additional Duas & Prayers', iconKey: 'shieldalert' },
      { id: 'qabr-ziyarat-dua', title: 'Qabr Ki Ziyarat Dua', section: 'Additional Duas & Prayers', iconKey: 'mosque' },
      { id: 'chand-dekhne-dua', title: 'Chand Dekhne ki Dua', section: 'Additional Duas & Prayers', iconKey: 'moonstar' },
      { id: 'arafa-dua', title: 'Arafa ke din ki Dua', section: 'Additional Duas & Prayers', iconKey: 'sparkles' },
      { id: 'sehri-iftari-dua', title: 'Sehri aur Iftari Dua', section: 'Additional Duas & Prayers', iconKey: 'utensils' },
      { id: 'humbistari-tarika', title: 'Humbistari ka Tarika', section: 'Additional Duas & Prayers', iconKey: 'users' },
      { id: 'dard-dua-2', title: 'Dard ki Dua', section: 'Additional Duas & Prayers', iconKey: 'heart' },
      { id: 'bimar-pursi-dua', title: 'Bimar pursi ke waqt ki Dua', section: 'Additional Duas & Prayers', iconKey: 'activity' }
    ]
  },
  {
    title: 'Quran & Hadith',
    items: [
      { id: '40-rabbana-duas', title: '40 Rabbana Duas', section: 'Quran & Hadith', iconKey: 'book' },
      { id: 'quran-taruf-2', title: 'Quran ka Taruf', section: 'Quran & Hadith', iconKey: 'bookmarked' },
      { id: 'quran-hindi-pdf', title: 'Quran Hindi PDF', section: 'Quran & Hadith', iconKey: 'file' },
      { id: 'bukhari-hindi-pdf', title: 'Sahih Bukhari Hindi (PDF)', section: 'Quran & Hadith', iconKey: 'file' },
      { id: 'bukhari-roman-pdf', title: 'Sahih Bukhari Roman Urdu (PDF)', section: 'Quran & Hadith', iconKey: 'file' },
      { id: 'hadees-acchi-baatein', title: 'Hadees ki Acchi Baatein', section: 'Quran & Hadith', iconKey: 'scroll' },
      { id: 'moon-splitting-hadith', title: 'Moon Splitting in Hadith', section: 'Quran & Hadith', iconKey: 'moonstar' },
      { id: '99-qeemti-baatein', title: '99 Qeemti Baatein', section: 'Quran & Hadith', iconKey: 'layers' },
      { id: 'nikah-masail', title: 'Nikah ke Masail', section: 'Quran & Hadith', iconKey: 'heart' }
    ]
  },
  {
    title: 'Islamic Teachings',
    items: [
      { id: 'allah-parichay', title: 'Allah ka Parichay', section: 'Islamic Teachings', iconKey: 'crown' },
      { id: 'islam-kitna-purana', title: 'Islam Dharm kitna Purana', section: 'Islamic Teachings', iconKey: 'globe' },
      { id: 'aqiqah-tarika', title: 'Aqiqah kaise kare', section: 'Islamic Teachings', iconKey: 'baby' },
      { id: 'astaghfar-dua', title: 'Astaghfar ki Dua', section: 'Islamic Teachings', iconKey: 'sparkles' },
      { id: 'jume-ka-din', title: 'Jume ka Din (Friday)', section: 'Islamic Teachings', iconKey: 'calendar' },
      { id: 'islamic-12-months', title: 'Islamic 12 Months', section: 'Islamic Teachings', iconKey: 'calendar' },
      { id: 'inshallah-meaning', title: 'Inshallah Meaning', section: 'Islamic Teachings', iconKey: 'check' },
      { id: 'inna-lillahi-meaning', title: 'Inna Lillahi wa Inna Ilayhi Rajiun', section: 'Islamic Teachings', iconKey: 'flame' },
      { id: 'miya-biwi-huqooq', title: 'Miya Biwi ke Huqooq (PDF)', section: 'Islamic Teachings', iconKey: 'file' }
    ]
  },
  {
    title: 'Eid & Special Occasions',
    items: [
      { id: 'eid-namaz-tarika', title: 'Eid ki Namaz ka Tarika', section: 'Eid & Special Occasions', iconKey: 'mosque' },
      { id: '12-rabi-ul-awwal', title: '12 Rabi ul Awwal', section: 'Eid & Special Occasions', iconKey: 'sparkles' },
      { id: 'shab-e-meraj', title: 'Shab-e-Meraj', section: 'Eid & Special Occasions', iconKey: 'rocket' },
      { id: 'shab-e-barat', title: 'Shab-e-Barat (15 Shaban)', section: 'Eid & Special Occasions', iconKey: 'moonstar' },
      { id: 'shab-e-qadr', title: 'Shab-e-Qadr (Laylat ul Qadr)', section: 'Eid & Special Occasions', iconKey: 'star' },
      { id: 'muharram-roza', title: 'Muharram ka Roza (Ashura)', section: 'Eid & Special Occasions', iconKey: 'calendar' },
      { id: 'youm-e-arfa', title: 'Youm-e-Arfa (9 Zil Hijjah) Roza', section: 'Eid & Special Occasions', iconKey: 'compass' },
      { id: 'maidane-hashr', title: 'Maidane Hashr Series (Index)', section: 'Eid & Special Occasions', iconKey: 'layers' },
      { id: 'taziya-kya-hota-hai', title: 'Taziya kya hota hai?', section: 'Eid & Special Occasions', iconKey: 'mosque' }
    ]
  },
  {
    title: 'Historical & Prophet Stories',
    items: [
      { id: 'allah-rehmat-waqia', title: 'Allah ki Rehmat ka Waqia', section: 'Historical & Prophet Stories', iconKey: 'heart' },
      { id: 'qayamat-kab-aayegi', title: 'Qayamat Kab Aayegi', section: 'Historical & Prophet Stories', iconKey: 'clock' },
      { id: 'history-dead-sea', title: 'History of Dead Sea', section: 'Historical & Prophet Stories', iconKey: 'droplets' },
      { id: 'shaikh-abdul-qadir', title: 'Shaikh Abdul Qadir Jeelani (R.A)', section: 'Historical & Prophet Stories', iconKey: 'mosque' },
      { id: 'ashab-e-feel', title: 'Ashab-e-Feel ka Waqiya', section: 'Historical & Prophet Stories', iconKey: 'shield' },
      { id: 'seeratun-nabi-series', title: 'Seeratun Nabi Series', section: 'Historical & Prophet Stories', iconKey: 'book' },
      { id: 'chand-do-tukdo-hadith', title: 'Kya Chand do Tukdo me bata tha?', section: 'Historical & Prophet Stories', iconKey: 'moonstar' },
      { id: 'kunde-ki-niyaz', title: 'Kunde ki Niyaz ki Haqeeqat', section: 'Historical & Prophet Stories', iconKey: 'help' },
      { id: 'dajjal-ki-haqeeqat', title: 'Dajjal ki Haqeeqat', section: 'Historical & Prophet Stories', iconKey: 'flame' }
    ]
  }
];

function renderIcon(k: string) {
  const c = 'w-5 h-5 text-[#B47B2B] dark:text-amber-400';
  const map: Record<string, React.ReactNode> = {
    scroll: <ScrollText className={c} />, languages: <Languages className={c} />,
    help: <HelpCircle className={c} />, book: <BookOpen className={c} />,
    mosque: <Landmark className={c} />, sparkles: <Sparkles className={c} />,
    bookmarked: <BookMarked className={c} />, scale: <Scale className={c} />,
    users: <Users className={c} />, car: <Car className={c} />,
    heart: <Heart className={c} />, activity: <Activity className={c} />,
    eye: <Eye className={c} />, award: <Award className={c} />,
    moonstar: <MoonStar className={c} />, smile: <Smile className={c} />,
    compass: <Compass className={c} />, sunrise: <Sunrise className={c} />,
    shieldalert: <ShieldAlert className={c} />, utensils: <Utensils className={c} />,
    file: <FileText className={c} />, layers: <Layers className={c} />,
    crown: <Crown className={c} />, globe: <Globe className={c} />,
    baby: <Baby className={c} />, calendar: <Calendar className={c} />,
    check: <CheckCircle2 className={c} />, flame: <Flame className={c} />,
    rocket: <Rocket className={c} />, star: <Star className={c} />,
    clock: <Clock className={c} />, droplets: <Droplets className={c} />
  };
  return map[k] || <BookOpen className={c} />;
}

function defaultCards(_tile: GridTile): TopicCard[] {
  return [];
}

function detectTopicIdFromText(s: string, kind: PostType): string {
  if (/safar|सफर|सफ़र/i.test(s)) return 'safar-dua';
  if (/azan|अज़ान|अजान/i.test(s)) return 'azan-dua';
  if (/namaz|नमाज़|नमाज/i.test(s)) return 'namaz-tarika';
  if (/darood|दुरूद|दरूद/i.test(s)) return 'darood-sharif';
  if (/kalma|कलिमा|कलमा/i.test(s)) return 'kalma-hindi';
  if (/sajda|सजदा|सज्दा/i.test(s)) return 'sajde-dua';
  if (/nazar|नज़र|नजर/i.test(s)) return 'nazar-dua';
  if (/dard|दर्द/i.test(s)) return 'dard-dua';
  if (/bechain|बेचैनी/i.test(s)) return 'bechaini-dua';
  if (/qayamat|क़यामत|कयामत/i.test(s)) return 'qayamat-kab-aayegi';
  if (/dajjal|दज्जाल/i.test(s)) return 'dajjal-ki-haqeeqat';
  if (/quran|क़ुरआन|कुरान/i.test(s)) return 'quran-taruf';
  if (/nikah|निकाह/i.test(s)) return 'nikah-masail';

  if (kind === 'dua') return 'bechaini-dua';
  if (kind === 'hadees') return /[अ-ह]/u.test(s) ? 'hadees-hindi' : 'hadees-roman';
  if (kind === 'quote') return 'hadees-acchi-baatein';
  return '';
}

function autoRoutePost(title: string, content: string, kind: PostType, selectedTopicId: string) {
  const s = `${title} ${content}`.toLowerCase();
  const k =
    kind !== 'auto'
      ? kind
      : /dua|दुआ|सफर|सजदा|अज़ान|नमाज़|नमाज|दुरूद|दरूद|कलमा/i.test(s) ? 'dua'
      : /hadees|हदीस|बुखारी|मुस्लिम/i.test(s) ? 'hadees'
      : /quote|बात|अक़वाल|नसीहत/i.test(s) ? 'quote' : 'story';

  if (selectedTopicId && selectedTopicId !== 'auto-box') {
    return { isTopic: true, topicId: selectedTopicId, category: 'Akhlaq' };
  }

  const matchedId = detectTopicIdFromText(s, k);
  if (matchedId) {
    const cat = k === 'hadees' ? 'Moral Hikmah' : k === 'quote' ? 'Quotes' : 'Akhlaq';
    return { isTopic: true, topicId: matchedId, category: cat };
  }

  return {
    isTopic: false,
    topicId: '',
    category: /prophet|nabi|नबी|सहाबा|sahaba/i.test(s) ? 'Prophets' : 'Moral Hikmah'
  };
}

const DEFAULT_LEGAL: Record<string, { title: string; content: string }> = {
  'about-us': { title: 'About Us', content: 'Authentic Islamic stories, duas, hadees, and reflections in a clean reading layout.' },
  'contact-us': { title: 'Contact Us', content: 'Email: editorial@islamicstories.example' },
  'privacy-policy': { title: 'Privacy Policy', content: 'Bookmarks, theme settings, and local edits are stored in your browser.' },
  'terms-and-conditions': { title: 'Terms and Conditions', content: 'For personal and educational reading.' },
  'disclaimer': { title: 'Disclaimer', content: 'Consult qualified scholars for specific religious rulings.' }
};

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('is_dark') === 'true');
  const [worldLang, setWorldLang] = useState(() => {
    const m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
    return m ? decodeURIComponent(m[1]).split('/')[2] || '' : '';
  });
  const [view, setView] = useState<'home' | 'topic' | 'story' | 'legal' | 'admin'>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'hinglish' | 'hindi'>('hinglish');
  const [activeTopic, setActiveTopic] = useState<GridTile | null>(null);
  const [scriptLang, setScriptLang] = useState<'hindi' | 'roman'>('hindi');

  // Noor-e-Islam AI Assistant state (strict 2 questions limit)
  const [islamicQuestion, setIslamicQuestion] = useState('');
  const [islamicAnswer, setIslamicAnswer] = useState('');
  const [islamicLoading, setIslamicLoading] = useState(false);
  const [usedIslamicQuestions, setUsedIslamicQuestions] = useState<number>(() => {
    try {
      const n = parseInt(localStorage.getItem(ISLAMIC_Q_STORAGE_KEY) || '0', 10);
      return Number.isNaN(n) ? 0 : Math.min(Math.max(n, 0), MAX_ISLAMIC_QUESTIONS);
    } catch {
      return 0;
    }
  });

  const [topicMap, setTopicMap] = useState<Record<string, TopicCard[]>>(() => {
    try { return JSON.parse(localStorage.getItem('is_topics') || '{}'); } catch { return {}; }
  });
  const [stories, setStories] = useState<StoryItem[]>(() => {
    try { return JSON.parse(localStorage.getItem('is_stories') || '[]'); } catch { return []; }
  });
  const [currentStory, setCurrentStory] = useState<StoryItem | null>(null);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('is_saved') || '[]'); } catch { return []; }
  });
  const [legalSlug, setLegalSlug] = useState('about-us');
  const [legalMap, setLegalMap] = useState<Record<string, { title: string; content: string }>>(() => {
    try { return { ...DEFAULT_LEGAL, ...JSON.parse(localStorage.getItem('is_legal') || '{}') }; } catch { return DEFAULT_LEGAL; }
  });

  const [adminUnlocked, setAdminUnlocked] = useState(() => sessionStorage.getItem('is_admin') === '1');
  const [passInput, setPassInput] = useState('');
  const [adminTab, setAdminTab] = useState<'publish' | 'stories' | 'topics' | 'legal'>('publish');
  const [editStoryId, setEditStoryId] = useState<string | null>(null);
  const [postType, setPostType] = useState<PostType>('auto');
  const [publishTargetBox, setPublishTargetBox] = useState<string>('auto-box');
  const [title, setTitle] = useState('');
  const [catInput, setCatInput] = useState('Prophets');
  const [refInput, setRefInput] = useState('');
  const [imgInput, setImgInput] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');

  const allTiles = GRID_SECTIONS.flatMap((s) => s.items);
  const [selTopicId, setSelTopicId] = useState(allTiles[0].id);
  const selTopic = allTiles.find((t) => t.id === selTopicId) || allTiles[0];
  const [draftCards, setDraftCards] = useState<TopicCard[]>(() => topicMap[selTopic.id] || defaultCards(selTopic));

  const [editLegalTitle, setEditLegalTitle] = useState(legalMap['about-us'].title);
  const [editLegalBody, setEditLegalBody] = useState(legalMap['about-us'].content);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);
  const taps = useRef(0);
  const tapTimer = useRef<number | null>(null);

  const notify = (ok: boolean, msg: string) => {
    setToast({ ok, msg });
    window.setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => { localStorage.setItem('is_dark', String(dark)); }, [dark]);
  useEffect(() => { localStorage.setItem('is_topics', JSON.stringify(topicMap)); }, [topicMap]);
  useEffect(() => { localStorage.setItem('is_stories', JSON.stringify(stories)); }, [stories]);
  useEffect(() => { localStorage.setItem('is_saved', JSON.stringify(bookmarks)); }, [bookmarks]);
  useEffect(() => { localStorage.setItem('is_legal', JSON.stringify(legalMap)); }, [legalMap]);
  useEffect(() => {
    try {
      localStorage.setItem(ISLAMIC_Q_STORAGE_KEY, String(Math.min(usedIslamicQuestions, MAX_ISLAMIC_QUESTIONS)));
    } catch {}
  }, [usedIslamicQuestions]);

  // Load latest site state from Cloudflare KV on startup
  useEffect(() => {
    let active = true;
    fetch('/api/data')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || typeof data !== 'object') return;
        const nextTopics = data.topics && typeof data.topics === 'object' ? data.topics : {};
        const nextStories = Array.isArray(data.stories) ? data.stories : [];
        const nextLegal = data.legal && typeof data.legal === 'object'
          ? { ...DEFAULT_LEGAL, ...data.legal }
          : DEFAULT_LEGAL;

        setTopicMap(nextTopics);
        setStories(nextStories);
        setLegalMap(nextLegal);
        setEditLegalTitle(nextLegal[legalSlug]?.title || '');
        setEditLegalBody(nextLegal[legalSlug]?.content || '');

        localStorage.setItem('is_topics', JSON.stringify(nextTopics));
        localStorage.setItem('is_stories', JSON.stringify(nextStories));
        localStorage.setItem('is_legal', JSON.stringify(nextLegal));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const syncToKV = async (
    nextTopics: Record<string, TopicCard[]>,
    nextStories: StoryItem[],
    nextLegal: Record<string, { title: string; content: string }>
  ) => {
    try {
      const res = await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topics: nextTopics,
          stories: nextStories,
          legal: nextLegal
        })
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    if (document.getElementById('gt-init')) return;
    (window as unknown as { googleTranslateElementInit?: () => void }).googleTranslateElementInit = () => {
      const El = (window as unknown as {
        google?: { translate?: { TranslateElement?: new (o: { pageLanguage: string; autoDisplay: boolean }, id: string) => void } };
      }).google?.translate?.TranslateElement;
      if (El) new El({ pageLanguage: 'en', autoDisplay: false }, 'gt_box');
    };
    const sc = document.createElement('script');
    sc.id = 'gt-init';
    sc.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    sc.async = true;
    document.body.appendChild(sc);
  }, []);

  const changeWorldLang = (code: string) => {
    setWorldLang(code);
    if (!code) {
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      window.location.reload();
      return;
    }
    document.cookie = `googtrans=/auto/${code}; path=/;`;
    const combo = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
    if (combo) { combo.value = code; combo.dispatchEvent(new Event('change')); }
    else window.location.reload();
  };

  const goHome = () => {
    setView('home'); setActiveTopic(null); setSavedOnly(false); setCategory('All'); setSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTopic = (item: GridTile) => {
    if (item.id === 'hadees-roman') setScriptLang('roman');
    if (item.id === 'hadees-hindi') setScriptLang('hindi');
    setActiveTopic(item); setView('topic'); setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onBrandClick = () => {
    taps.current += 1;
    if (tapTimer.current) window.clearTimeout(tapTimer.current);
    tapTimer.current = window.setTimeout(() => { taps.current = 0; }, 1800);
    if (taps.current >= 5) { taps.current = 0; setView('admin'); }
    else goHome();
  };

  const remainingIslamicQuestions = Math.max(MAX_ISLAMIC_QUESTIONS - usedIslamicQuestions, 0);
  const isIslamicLimitReached = usedIslamicQuestions >= MAX_ISLAMIC_QUESTIONS;

  const handleAskIslamicAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isIslamicLimitReached || islamicLoading) return;

    const cleanQ = islamicQuestion.trim();
    if (!cleanQ) {
      setIslamicAnswer('Pehle apna Islamic sawal likhein.');
      return;
    }

    // Limit count pehle increment karein taaki refresh/retry se bypass na ho
    const nextUsed = Math.min(usedIslamicQuestions + 1, MAX_ISLAMIC_QUESTIONS);
    setUsedIslamicQuestions(nextUsed);
    try {
      localStorage.setItem(ISLAMIC_Q_STORAGE_KEY, String(nextUsed));
    } catch {}

    setIslamicLoading(true);
    setIslamicAnswer('Jawab taiyaar ho raha hai...');

    try {
      const res = await fetch(WORKER_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: cleanQ })
      });
      const data = await res.json();
      if (!res.ok) {
        setIslamicAnswer(data.error || 'Jawab laane mein dikkat aayi, kripya thodi der baad try karein.');
      } else {
        setIslamicAnswer(data.answer || 'Jawab uplabdh nahi ho saka.');
      }
      setIslamicQuestion('');
    } catch {
      setIslamicAnswer('Network error aaya. Kripya baad mein koshish karein.');
    } finally {
      setIslamicLoading(false);
    }
  };

  const onImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f || !f.type.startsWith('image/')) return;
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = img.width > 800 ? 800 / img.width : 1;
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
        setImgInput(c.toDataURL('image/jpeg', 0.7));
      };
      img.src = String(r.result || '');
    };
    r.readAsDataURL(f);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return notify(false, 'Title aur content likhein');
    const route = autoRoutePost(title, content, postType, publishTargetBox);

    if (!editStoryId && route.isTopic && route.topicId) {
      const t = allTiles.find((x) => x.id === route.topicId) || allTiles[0];
      const card: TopicCard = {
        id: `${t.id}-${Date.now()}`,
        subLabel: `${t.section} • ${t.title}`,
        heading: title.trim(),
        narrator: excerpt.trim() || 'Published via Admin',
        bodyHindi: content.trim(),
        bodyRoman: content.trim(),
        reference: refInput.trim() || 'Published'
      };
      const nextTopics = { ...topicMap, [t.id]: [card, ...(topicMap[t.id] || defaultCards(t))] };
      setTopicMap(nextTopics);
      if (t.id === selTopic.id) setDraftCards(nextTopics[t.id]);
      const ok = await syncToKV(nextTopics, stories, legalMap);
      setTitle(''); setExcerpt(''); setContent(''); setRefInput(''); setImgInput('');
      notify(ok, ok ? `"${t.title}" box mein KV par publish ho gaya` : `"${t.title}" local mein save hua (KV check karein)`);
      setActiveTopic(t); setView('topic');
      return;
    }

    const words = content.trim().split(/\s+/).length;
    const item: StoryItem = {
      id: editStoryId || `st-${Date.now()}`,
      title: title.trim(),
      category: postType === 'auto' ? route.category : catInput,
      excerpt: excerpt.trim() || content.trim().slice(0, 140) + '...',
      content: content.trim(),
      readTime: `${Math.max(1, Math.ceil(words / 180))} min read`,
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'published',
      imageUrl: imgInput || undefined
    };
    const nextStories = editStoryId
      ? stories.map((x) => (x.id === editStoryId ? item : x))
      : [item, ...stories];
    setStories(nextStories);
    const ok = await syncToKV(topicMap, nextStories, legalMap);
    setEditStoryId(null); setTitle(''); setExcerpt(''); setContent(''); setRefInput(''); setImgInput('');
    notify(ok, ok ? `"${item.category}" stories mein KV par publish ho gaya` : `"${item.category}" local mein save hua (KV check karein)`);
  };

  const q = search.trim().toLowerCase();
  const visibleSections = GRID_SECTIONS.map((sec) => ({
    ...sec,
    items: q ? sec.items.filter((i) => i.title.toLowerCase().includes(q) || i.section.toLowerCase().includes(q)) : sec.items
  })).filter((s) => s.items.length > 0);

  const visibleStories = stories.filter((s) => {
    if (savedOnly && !bookmarks.includes(s.id)) return false;
    if (category !== 'All' && s.category !== category) return false;
    if (q) return s.title.toLowerCase().includes(q) || s.excerpt.toLowerCase().includes(q);
    return true;
  });

  return (
    <div className={`min-h-screen flex flex-col ${dark ? 'bg-[#121413] text-stone-100' : 'bg-[#FAF8F5] text-stone-900'}`}>
      <div id="gt_box" className="hidden" />
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg ${toast.ok ? 'bg-emerald-900 text-white' : 'bg-red-700 text-white'}`}>
          {toast.msg}
        </div>
      )}

      {/* Drawer Menu */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <aside className={`relative w-72 max-w-[85vw] h-full overflow-y-auto p-5 z-10 ${dark ? 'bg-[#171a18]' : 'bg-white'}`}>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-200 dark:border-stone-800">
              <div>
                <p className="font-serif font-bold text-lg text-[#B47B2B]">Ummat-e-Nabi</p>
                <p className="text-[11px] text-stone-500">Quran Hadees Quotes</p>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2 mb-4">
              <button type="button" onClick={() => setDrawerTab('hinglish')} className={`px-3 py-1 rounded text-xs font-semibold border ${drawerTab === 'hinglish' ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'border-stone-300 dark:border-stone-700'}`}>
                Hinglish
              </button>
              <button type="button" onClick={() => setDrawerTab('hindi')} className={`px-3 py-1 rounded text-xs font-semibold border ${drawerTab === 'hindi' ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'border-stone-300 dark:border-stone-700'}`}>
                हिन्दी
              </button>
            </div>

            <div className="space-y-4">
              {MENU_GROUPS.map((g) => (
                <div key={g.heading}>
                  <p className="text-xs font-bold text-[#B47B2B] mb-2">{g.heading}</p>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs">
                    {g.links.map((lk) => (
                      <button
                        key={lk.label}
                        type="button"
                        onClick={() => {
                          if (lk.topicId) {
                            const found = allTiles.find((t) => t.id === lk.topicId);
                            if (found) openTopic(found);
                          } else {
                            setCategory(lk.category || 'All'); setView('home'); setDrawerOpen(false);
                          }
                        }}
                        className="text-left py-1 hover:text-[#EA580C] truncate"
                      >
                        {lk.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Top Bar */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-md ${dark ? 'bg-[#121413]/90 border-stone-800' : 'bg-[#FAF8F5]/90 border-stone-200'}`}>
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Menu" className="p-2 rounded-lg border border-stone-200 dark:border-stone-700">
              <Menu className="w-4 h-4" />
            </button>
            <button type="button" onClick={onBrandClick} className="font-serif font-bold text-base sm:text-lg">
              Ummat-e-Nabi
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
            <select
              aria-label="Language"
              value={worldLang}
              onChange={(e) => changeWorldLang(e.target.value)}
              className={`px-2 py-1.5 rounded-lg text-xs border shrink-0 ${dark ? 'bg-stone-900 border-stone-700' : 'bg-white border-stone-200'}`}
            >
              {WORLD_LANGS.map((l) => <option key={l.code || 'def'} value={l.code}>{l.label}</option>)}
            </select>
            <button type="button" onClick={goHome} className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 shrink-0" title="Home">
              <Home className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => { setView('home'); setSavedOnly((p) => !p); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-stone-200 dark:border-stone-700 shrink-0">
              <BookmarkCheck className="w-3.5 h-3.5" />
              <span>{bookmarks.length}</span>
            </button>
            <button type="button" onClick={() => setDark((d) => !d)} aria-label="Theme" className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 shrink-0">
              {dark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-6">
        {view === 'home' && (
          <>
            <div className="relative max-w-xl mb-6">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search duas, hadees, stories..."
                className={`w-full pl-10 pr-8 py-2.5 rounded-xl text-sm border ${dark ? 'bg-stone-900 border-stone-700' : 'bg-white border-stone-200'}`}
              />
              {search && <button type="button" onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-stone-400" /></button>}
            </div>

            {/* Noor-e-Islam AI Assistant (Strictly 2 Questions Limit) */}
            {!savedOnly && (
              <section
                aria-label="Noor-e-Islam AI Assistant"
                className={`rounded-2xl p-4 sm:p-6 border mb-8 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-amber-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)]'}`}
              >
                <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#B47B2B] dark:text-amber-400" />
                    <h2 className="font-serif font-bold text-base sm:text-lg">Noor-e-Islam AI Assistant</h2>
                  </div>
                  <span className="text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800">
                    Only 2 Islamic question limit
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mb-2">
                  Quran, Hadith, Namaz, Dua aur Islamic baaton ke baare mein sawal poochein. <strong>Only 2 Islamic question limit</strong> lagu hai.
                </p>

                <p className={`text-xs font-semibold mb-3 ${isIslamicLimitReached ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {isIslamicLimitReached
                    ? `Limit khatam ho gayi — Only 2 Islamic question limit reached (${remainingIslamicQuestions}/${MAX_ISLAMIC_QUESTIONS} left)`
                    : `Remaining questions: ${remainingIslamicQuestions}/${MAX_ISLAMIC_QUESTIONS} • Only 2 Islamic question limit`}
                </p>

                <form onSubmit={handleAskIslamicAI} className="space-y-3">
                  <textarea
                    rows={2}
                    value={islamicQuestion}
                    disabled={isIslamicLimitReached || islamicLoading}
                    onChange={(e) => setIslamicQuestion(e.target.value)}
                    placeholder={
                      isIslamicLimitReached
                        ? 'Only 2 Islamic question limit khatam ho chuki hai.'
                        : 'Apna Islamic sawal yahan likhein...'
                    }
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm border resize-none disabled:opacity-60 disabled:cursor-not-allowed ${dark ? 'bg-stone-900 border-stone-700' : 'bg-[#FAF8F5] border-stone-200'}`}
                  />

                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <button
                      type="submit"
                      disabled={isIslamicLimitReached || islamicLoading}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#14532D] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {isIslamicLimitReached
                          ? 'Limit Khatam (Only 2 Islamic question limit)'
                          : islamicLoading
                          ? 'Jawab aa raha hai...'
                          : 'Sawal Poochein'}
                      </span>
                    </button>
                    <span className="text-[11px] text-stone-500 dark:text-stone-400 font-medium">
                      Only 2 Islamic question limit
                    </span>
                  </div>
                </form>

                {islamicAnswer && (
                  <div className={`mt-4 p-3.5 rounded-xl border text-xs sm:text-sm leading-relaxed whitespace-pre-line ${dark ? 'bg-stone-900/90 border-stone-800' : 'bg-[#FAF8F5] border-stone-200'}`}>
                    {islamicAnswer}
                  </div>
                )}
              </section>
            )}

            {!savedOnly && (
              <div className="space-y-8 mb-10">
                {visibleSections.map((sec) => (
                  <section key={sec.title}>
                    <h2 className="font-bold text-sm sm:text-base mb-3 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#B47B2B]" />
                      <span>{sec.title}</span>
                    </h2>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-3">
                      {sec.items.map((tile) => (
                        <button
                          key={tile.id}
                          type="button"
                          onClick={() => openTopic(tile)}
                          className={`rounded-2xl p-3 sm:p-4 border text-center flex flex-col items-center justify-center gap-2 transition hover:-translate-y-0.5 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.03)]'}`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${dark ? 'bg-amber-950/50' : 'bg-[#FBF5E8]'}`}>
                            {renderIcon(tile.iconKey)}
                          </div>
                          <span className="text-[11px] sm:text-xs font-medium leading-tight line-clamp-2">{tile.title}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}

            <div className="flex gap-2 overflow-x-auto pb-2 mb-5 no-scrollbar">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => { setSavedOnly(false); setCategory(c); }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border ${category === c && !savedOnly ? 'bg-[#14532D] text-white border-[#14532D]' : dark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'}`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleStories.map((st) => (
                <article
                  key={st.id}
                  onClick={() => { setCurrentStory(st); setView('story'); }}
                  className={`cursor-pointer rounded-2xl p-5 border flex flex-col justify-between transition hover:-translate-y-0.5 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}
                >
                  <div>
                    {st.imageUrl && <img src={st.imageUrl} alt={st.title} className="w-full h-36 object-cover rounded-xl mb-3" />}
                    <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 mb-2">{st.category}</span>
                    <h3 className="font-serif font-bold text-lg mb-1.5">{st.title}</h3>
                    <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 line-clamp-3 mb-4">{st.excerpt}</p>
                  </div>
                  <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500">
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{st.readTime}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBookmarks((p) => p.includes(st.id) ? p.filter((x) => x !== st.id) : [...p, st.id]);
                      }}
                      className="p-1"
                    >
                      {bookmarks.includes(st.id) ? <BookmarkCheck className="w-4 h-4 text-emerald-600" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {view === 'topic' && activeTopic && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-2 mb-5 flex-wrap">
              <button type="button" onClick={goHome} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900">
                <ArrowLeft className="w-4 h-4" /><span>Back</span>
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={() => setScriptLang('hindi')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${scriptLang === 'hindi' ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-white dark:bg-stone-900 border-stone-300 dark:border-stone-700'}`}>
                  हिन्दी में हदीस
                </button>
                <button type="button" onClick={() => setScriptLang('roman')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${scriptLang === 'roman' ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-white dark:bg-stone-900 border-stone-300 dark:border-stone-700'}`}>
                  ROMAN URDU
                </button>
              </div>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-5">{activeTopic.title}</h1>
            <div className="space-y-5">
              {(topicMap[activeTopic.id] || defaultCards(activeTopic)).length === 0 ? (
                <div className={`rounded-2xl p-6 border text-center text-sm text-stone-500 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                  Is box mein abhi koi post nahi hai. Admin se publish karein.
                </div>
              ) : (
                (topicMap[activeTopic.id] || defaultCards(activeTopic)).map((c) => (
                  <div key={c.id}>
                    <p className="text-xs font-semibold text-stone-500 mb-2">● {c.subLabel}</p>
                    <div className={`rounded-2xl p-5 sm:p-6 border ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                      <h2 className="font-bold text-lg mb-1">{c.heading}</h2>
                      <p className="text-xs text-stone-500 mb-3">{c.narrator}</p>
                      <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line mb-4">{scriptLang === 'hindi' ? c.bodyHindi : c.bodyRoman}</p>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] dark:text-amber-300">
                        <span className="w-2 h-2 bg-[#991B1B] dark:bg-amber-300 inline-block" /><span>{c.reference}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {view === 'story' && currentStory && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-5">
              <button type="button" onClick={goHome} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900">
                <ArrowLeft className="w-4 h-4" /><span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => navigator.share?.({ title: currentStory.title, text: currentStory.excerpt, url: location.href }).catch(() => {})}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900"
              >
                <Share2 className="w-4 h-4" /><span>Share</span>
              </button>
            </div>
            <article className={`rounded-2xl p-6 sm:p-8 border ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{currentStory.category}</span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold mt-3 mb-4">{currentStory.title}</h1>
              {currentStory.imageUrl && <img src={currentStory.imageUrl} alt={currentStory.title} className="w-full max-h-80 object-cover rounded-xl mb-5" />}
              <div className="space-y-4 text-sm sm:text-base leading-relaxed whitespace-pre-line">{currentStory.content}</div>
            </article>
          </div>
        )}

        {view === 'legal' && (
          <div className="max-w-3xl mx-auto">
            <button type="button" onClick={goHome} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 mb-5">
              <ArrowLeft className="w-4 h-4" /><span>Back</span>
            </button>
            <div className={`rounded-2xl p-6 sm:p-8 border ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
              <h1 className="font-serif text-2xl font-bold mb-4">{legalMap[legalSlug]?.title}</h1>
              <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line">{legalMap[legalSlug]?.content}</p>
            </div>
          </div>
        )}

        {view === 'admin' && (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-5">
              <button type="button" onClick={goHome} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900">
                <ArrowLeft className="w-4 h-4" /><span>Home</span>
              </button>
              {adminUnlocked && (
                <button type="button" onClick={() => { setAdminUnlocked(false); sessionStorage.removeItem('is_admin'); setView('home'); }} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-red-300 text-red-600">
                  <LogOut className="w-4 h-4" /><span>Lock</span>
                </button>
              )}
            </div>

            {!adminUnlocked ? (
              <form onSubmit={(e) => { e.preventDefault(); if (passInput.length >= 4) { setAdminUnlocked(true); sessionStorage.setItem('is_admin', '1'); setPassInput(''); } else notify(false, 'Password daalein'); }} className={`max-w-sm mx-auto rounded-2xl p-6 border space-y-4 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                <div className="flex items-center gap-2 font-serif font-bold text-xl"><Shield className="w-5 h-5 text-[#14532D]" /><span>Admin Login</span></div>
                <input type="password" value={passInput} onChange={(e) => setPassInput(e.target.value)} placeholder="Admin password" className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white">Unlock</button>
              </form>
            ) : (
              <div>
                <div className="flex gap-2 mb-5 flex-wrap">
                  {(['publish', 'stories', 'topics', 'legal'] as const).map((t) => (
                    <button key={t} type="button" onClick={() => setAdminTab(t)} className={`px-4 py-2 rounded-xl text-xs font-semibold border capitalize ${adminTab === t ? 'bg-[#14532D] text-white border-[#14532D]' : dark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'}`}>
                      {t === 'publish' ? 'Auto Publish' : t === 'stories' ? `Stories (${stories.length})` : t === 'topics' ? 'Topics & Duas' : 'Policies'}
                    </button>
                  ))}
                </div>

                {adminTab === 'publish' && (
                  <form onSubmit={handlePublish} className={`rounded-2xl p-6 border space-y-4 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                    <h2 className="font-serif text-xl font-bold">Publish Anything (Home Ke Box Ke Hisaab Se)</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={publishTargetBox}
                        onChange={(e) => setPublishTargetBox(e.target.value)}
                        className={`px-3 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                      >
                        <option value="auto-box">Auto Detect Box (Khud Chune)</option>
                        {GRID_SECTIONS.map((sec) => (
                          <optgroup key={sec.title} label={sec.title}>
                            {sec.items.map((it) => <option key={it.id} value={it.id}>{it.title}</option>)}
                          </optgroup>
                        ))}
                      </select>
                      <select
                        value={postType}
                        onChange={(e) => setPostType(e.target.value as PostType)}
                        className={`px-3 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                      >
                        <option value="auto">Auto Detect</option>
                        <option value="dua">Dua</option>
                        <option value="hadees">Hadees</option>
                        <option value="quote">Quote</option>
                        <option value="story">Story</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={catInput}
                        onChange={(e) => setCatInput(e.target.value)}
                        className={`px-3 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                      >
                        {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input value={refInput} onChange={(e) => setRefInput(e.target.value)} placeholder="Hawala (e.g. Bukhari)" className="px-3 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    </div>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title / Heading" className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <div className="flex gap-2 flex-col sm:flex-row">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 cursor-pointer shrink-0">
                        <ImagePlus className="w-4 h-4" /><span>Photo</span><input type="file" accept="image/*" onChange={onImagePick} className="hidden" />
                      </label>
                      <input value={imgInput} onChange={(e) => setImgInput(e.target.value)} placeholder="Image URL (optional)" className="flex-1 px-3.5 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    </div>
                    <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Short summary (optional)" className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <textarea rows={8} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Story, Quote, Dua ya Hadees likhein..." className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white">
                      <Send className="w-4 h-4" /><span>{editStoryId ? 'Update' : 'Publish'}</span>
                    </button>
                  </form>
                )}

                {adminTab === 'stories' && (
                  <div className="space-y-3">
                    {stories.map((s) => (
                      <div key={s.id} className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">{s.category}</span>
                          <p className="font-serif font-bold truncate">{s.title}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button type="button" onClick={() => { setEditStoryId(s.id); setTitle(s.title); setCatInput(s.category); setExcerpt(s.excerpt); setContent(s.content); setImgInput(s.imageUrl || ''); setAdminTab('publish'); }} className="p-2 rounded-lg border border-stone-300 dark:border-stone-700"><Edit3 className="w-4 h-4" /></button>
                          <button
                            type="button"
                            onClick={async () => {
                              const nextStories = stories.filter((x) => x.id !== s.id);
                              setStories(nextStories);
                              const ok = await syncToKV(topicMap, nextStories, legalMap);
                              notify(ok, ok ? 'Story KV se delete ho gayi' : 'Story local se delete hui');
                            }}
                            className="p-2 rounded-lg border border-red-300 text-red-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === 'topics' && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const nextTopics = { ...topicMap, [selTopic.id]: draftCards };
                      setTopicMap(nextTopics);
                      const ok = await syncToKV(nextTopics, stories, legalMap);
                      notify(ok, ok ? `"${selTopic.title}" KV par save ho gaya` : `"${selTopic.title}" local mein save hua`);
                    }}
                    className={`rounded-2xl p-6 border space-y-5 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}
                  >
                    <select
                      value={selTopicId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setSelTopicId(nextId);
                        const t = allTiles.find((x) => x.id === nextId) || allTiles[0];
                        setDraftCards(topicMap[nextId] || defaultCards(t));
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                    >
                      {GRID_SECTIONS.map((sec) => (
                        <optgroup key={sec.title} label={sec.title}>
                          {sec.items.map((it) => <option key={it.id} value={it.id}>{it.title}</option>)}
                        </optgroup>
                      ))}
                    </select>

                    {draftCards.map((c, idx) => (
                      <div key={c.id} className="rounded-xl p-4 border border-stone-200 dark:border-stone-800 space-y-3">
                        <input value={c.heading} onChange={(e) => setDraftCards((p) => p.map((x, i) => i === idx ? { ...x, heading: e.target.value } : x))} placeholder="Heading" className="w-full px-3 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                        <textarea rows={3} value={c.bodyHindi} onChange={(e) => setDraftCards((p) => p.map((x, i) => i === idx ? { ...x, bodyHindi: e.target.value } : x))} placeholder="Hindi text" className="w-full px-3 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                        <textarea rows={3} value={c.bodyRoman} onChange={(e) => setDraftCards((p) => p.map((x, i) => i === idx ? { ...x, bodyRoman: e.target.value } : x))} placeholder="Roman Urdu text" className="w-full px-3 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                        <input value={c.reference} onChange={(e) => setDraftCards((p) => p.map((x, i) => i === idx ? { ...x, reference: e.target.value } : x))} placeholder="Hawala / Reference" className="w-full px-3 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                      </div>
                    ))}

                    <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white">
                      <Save className="w-4 h-4" /><span>Save Topic</span>
                    </button>
                  </form>
                )}

                {adminTab === 'legal' && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const nextLegal = { ...legalMap, [legalSlug]: { title: editLegalTitle, content: editLegalBody } };
                      setLegalMap(nextLegal);
                      const ok = await syncToKV(topicMap, stories, nextLegal);
                      notify(ok, ok ? 'Policy KV par save ho gayi' : 'Policy local mein save hui');
                    }}
                    className={`rounded-2xl p-6 border space-y-4 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}
                  >
                    <select
                      value={legalSlug}
                      onChange={(e) => {
                        const sl = e.target.value;
                        setLegalSlug(sl);
                        setEditLegalTitle(legalMap[sl]?.title || '');
                        setEditLegalBody(legalMap[sl]?.content || '');
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                    >
                      {Object.keys(DEFAULT_LEGAL).map((k) => <option key={k} value={k}>{k}</option>)}
                    </select>
                    <input value={editLegalTitle} onChange={(e) => setEditLegalTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <textarea rows={8} value={editLegalBody} onChange={(e) => setEditLegalBody(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white">
                      <Save className="w-4 h-4" /><span>Save Policy</span>
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className={`border-t mt-10 py-6 px-4 text-xs ${dark ? 'border-stone-800 text-stone-400' : 'border-stone-200 text-stone-600'}`}>
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>Ummat-e-Nabi — Quran, Hadees, Duas &amp; Stories</span>
          <div className="flex flex-wrap gap-4">
            {Object.keys(DEFAULT_LEGAL).map((sl) => (
              <button key={sl} type="button" onClick={() => { setLegalSlug(sl); setView('legal'); }} className="hover:underline capitalize">
                {sl.replace(/-/g, ' ')}
              </button>
            ))}
            <button type="button" onClick={() => setView('admin')} className="font-semibold text-emerald-700 dark:text-emerald-400">Admin</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
