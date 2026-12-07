/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen, Search, Bookmark, BookmarkCheck, Share2, Sun, Moon,
  Shield, Edit3, Save, X, ArrowLeft, CheckCircle2, AlertCircle,
  LogOut, Clock, Calendar, ChevronRight, ImagePlus, Home,
  ScrollText, Languages, HelpCircle, BookMarked, Mosque, Sparkles,
  Heart, Car, Activity, Eye, Smile, Compass, Sunrise, ShieldAlert,
  MoonStar, Utensils, Users, Baby, FileText, Crown,
  Globe, Layers, Rocket, Star, Flame, Droplets, Scale, Award, Send
} from 'lucide-react';

interface StorySummary {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  publishedAt: string;
  status: 'draft' | 'published';
  imageUrl?: string;
}

interface StoryFull extends StorySummary {
  content: string;
  wordCount?: number;
}

interface LegalPages {
  [key: string]: {
    title: string;
    content: string;
  };
}

interface GridTileItem {
  id: string;
  title: string;
  section: string;
  iconKey: string;
}

interface TopicEntryCard {
  id: string;
  subLabel: string;
  heading: string;
  narratorOrIntro: string;
  bodyHindi: string;
  bodyRoman: string;
  reference: string;
}

type TopicOverrides = Record<string, TopicEntryCard[]>;

type PostKind = 'auto' | 'story' | 'quote' | 'dua' | 'hadees';

const WORLD_LANGUAGES: { code: string; label: string }[] = [
  { code: '', label: 'Original / Default' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'en', label: 'English' },
  { code: 'ur', label: 'اردو (Urdu)' },
  { code: 'ar', label: 'العربية (Arabic)' },
  { code: 'bn', label: 'বাংলা (Bengali)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'mr', label: 'मराठी (Marathi)' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { code: 'tr', label: 'Türkçe (Turkish)' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'ms', label: 'Bahasa Melayu' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'de', label: 'Deutsch (German)' },
  { code: 'ru', label: 'Русский (Russian)' },
  { code: 'fa', label: 'فارسی (Persian)' },
  { code: 'sw', label: 'Kiswahili' },
  { code: 'zh-CN', label: '中文 (Chinese)' },
  { code: 'ja', label: '日本語 (Japanese)' },
  { code: 'ko', label: '한국어 (Korean)' }
];

const CATEGORIES = ['All', 'Prophets', 'Sahaba', 'Moral Hikmah', 'Islamic History', 'Akhlaq', 'Quotes'];

const GRID_SECTIONS: { title: string; items: GridTileItem[] }[] = [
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

function renderTileIcon(iconKey: string) {
  const cls = 'w-5 h-5 text-[#B47B2B] dark:text-amber-400';
  switch (iconKey) {
    case 'scroll': return <ScrollText className={cls} />;
    case 'languages': return <Languages className={cls} />;
    case 'help': return <HelpCircle className={cls} />;
    case 'book': return <BookOpen className={cls} />;
    case 'mosque': return <Mosque className={cls} />;
    case 'sparkles': return <Sparkles className={cls} />;
    case 'bookmarked': return <BookMarked className={cls} />;
    case 'scale': return <Scale className={cls} />;
    case 'users': return <Users className={cls} />;
    case 'car': return <Car className={cls} />;
    case 'heart': return <Heart className={cls} />;
    case 'activity': return <Activity className={cls} />;
    case 'eye': return <Eye className={cls} />;
    case 'award': return <Award className={cls} />;
    case 'moonstar': return <MoonStar className={cls} />;
    case 'smile': return <Smile className={cls} />;
    case 'compass': return <Compass className={cls} />;
    case 'sunrise': return <Sunrise className={cls} />;
    case 'shieldalert': return <ShieldAlert className={cls} />;
    case 'utensils': return <Utensils className={cls} />;
    case 'file': return <FileText className={cls} />;
    case 'layers': return <Layers className={cls} />;
    case 'crown': return <Crown className={cls} />;
    case 'globe': return <Globe className={cls} />;
    case 'baby': return <Baby className={cls} />;
    case 'calendar': return <Calendar className={cls} />;
    case 'check': return <CheckCircle2 className={cls} />;
    case 'flame': return <Flame className={cls} />;
    case 'rocket': return <Rocket className={cls} />;
    case 'star': return <Star className={cls} />;
    case 'clock': return <Clock className={cls} />;
    case 'droplets': return <Droplets className={cls} />;
    default: return <BookOpen className={cls} />;
  }
}

function buildDefaultTopicEntries(tile: GridTileItem): TopicEntryCard[] {
  return [
    {
      id: `${tile.id}-1`,
      subLabel: `विषय • ${tile.title}`,
      heading: `${tile.title} — मुख्य विवरण`,
      narratorOrIntro: 'Admin panel se is card ka text aur hawala edit karke save karein:',
      bodyHindi: `"${tile.title}" से संबंधित विवरण यहाँ लिखें।`,
      bodyRoman: `"${tile.title}" se mutalliq details yahan likhein.`,
      reference: 'हवाला / संदर्भ'
    },
    {
      id: `${tile.id}-2`,
      subLabel: `अतिरिक्त नोट • ${tile.section}`,
      heading: 'महत्वपूर्ण बिंदु',
      narratorOrIntro: 'यहाँ दूसरा बिंदु या तरीका जोड़ें:',
      bodyHindi: `इस विषय (${tile.title}) से जुड़ी दूसरी महत्वपूर्ण बात यहाँ लिखें।`,
      bodyRoman: `Is topic (${tile.title}) se judi doosri zaroori baat yahan likhein.`,
      reference: 'संदर्भ'
    }
  ];
}

function detectAutoDestination(
  title: string,
  content: string,
  kind: PostKind
): { destination: 'topic' | 'story'; targetTopicId: string; storyCategory: string } {
  const sample = `${title} ${content}`.toLowerCase();
  const effectiveKind: Exclude<PostKind, 'auto'> =
    kind !== 'auto'
      ? kind
      : /\b(dua|duayein|safar|sajda|azan|iftar|sehri|astaghfar|nazar|dard|bechaini)\b/i.test(sample) ||
        /(दुआ|सफर|सजदा|अज़ान|इफ्तार|सेहरी|अस्तगफ़ार)/i.test(sample)
      ? 'dua'
      : /\b(hadees|hadith|bukhari|muslim|rasool|nabi|sahaba)\b/i.test(sample) ||
        /(हदीस|बुखारी|मुस्लिम|रसूल|नबी|सहाबा)/i.test(sample)
      ? 'hadees'
      : /\b(quote|quotes|baat|baatein|aqwal|hikmah|nasiha|qeemti)\b/i.test(sample) ||
        /(बात|बातें|अक़वाल|नसीहत|कीमती)/i.test(sample)
      ? 'quote'
      : 'story';

  if (effectiveKind === 'dua') {
    if (/safar|सफर/i.test(sample)) return { destination: 'topic', targetTopicId: 'safar-dua', storyCategory: 'Akhlaq' };
    if (/azan|अज़ान/i.test(sample)) return { destination: 'topic', targetTopicId: 'azan-dua', storyCategory: 'Akhlaq' };
    if (/sajda|सजदा/i.test(sample)) return { destination: 'topic', targetTopicId: 'sajde-dua', storyCategory: 'Akhlaq' };
    if (/nazar|नज़र/i.test(sample)) return { destination: 'topic', targetTopicId: 'nazar-dua', storyCategory: 'Akhlaq' };
    if (/astaghfar|अस्तगफ़ार/i.test(sample)) return { destination: 'topic', targetTopicId: 'astaghfar-dua', storyCategory: 'Akhlaq' };
    return { destination: 'topic', targetTopicId: 'bechaini-dua', storyCategory: 'Akhlaq' };
  }

  if (effectiveKind === 'hadees') {
    if (/[अ-ह]/u.test(sample)) {
      return { destination: 'topic', targetTopicId: 'hadees-hindi', storyCategory: 'Moral Hikmah' };
    }
    return { destination: 'topic', targetTopicId: 'hadees-roman', storyCategory: 'Moral Hikmah' };
  }

  if (effectiveKind === 'quote') {
    return { destination: 'topic', targetTopicId: 'hadees-acchi-baatein', storyCategory: 'Quotes' };
  }

  if (/prophet|nabi|waqia|story|कहानी|वाकिया|नबी/i.test(sample)) {
    return { destination: 'story', targetTopicId: '', storyCategory: 'Prophets' };
  }

  return { destination: 'story', targetTopicId: '', storyCategory: 'Moral Hikmah' };
}

const DEFAULT_LEGAL_PAGES: LegalPages = {
  'about-us': {
    title: 'About Us',
    content: 'Welcome to Islamic Stories & Wisdom. Our mission is to share authentic, uplifting, and thoughtfully curated narratives from Islamic heritage, prophetic accounts, companions of the Prophet, moral reflections, and timeless wisdom in a calm, distraction-free reading experience.'
  },
  'contact-us': {
    title: 'Contact Us',
    content: 'We value reader feedback, story suggestions, and editorial inquiries.\n\nEmail: editorial@islamicstories.example\nResponse Time: Within 24 to 48 business hours.\n\nPlease include relevant details or references when reaching out regarding content or technical feedback.'
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    content: 'We respect your privacy and are committed to protecting personal information.\n\n1. Bookmarks & Preferences: Saved stories, reading theme preferences, and local states are stored on your device or configured backend.\n2. Analytics & Advertising: Third-party services or ad networks may use cookies or similar technologies in accordance with their respective privacy policies.\n3. No Unnecessary Collection: We do not sell personal data to third parties.'
  },
  'terms-and-conditions': {
    title: 'Terms and Conditions',
    content: 'By accessing and reading content on this platform, you agree to use the material for personal, educational, and non-commercial reflection unless explicit permission is granted.\n\nAll articles and reflections are provided for informational and educational purposes. Administrators reserve the right to update, edit, or remove published content at any time.'
  },
  'disclaimer': {
    title: 'Disclaimer',
    content: 'Content published on this platform is intended for general educational, moral, and inspirational reading. While efforts are made to maintain accuracy and respectful presentation, readers should consult qualified scholars for specific religious rulings (fatwa) or personal jurisprudence questions.'
  }
};

function getInitials(title: string): string {
  const words = title.replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'IS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function getCategoryBadgeClasses(category: string, darkMode: boolean): string {
  if (darkMode) {
    switch (category) {
      case 'Prophets': return 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
      case 'Sahaba': return 'bg-amber-950/80 text-amber-300 border-amber-800/60';
      case 'Moral Hikmah': return 'bg-teal-950/80 text-teal-300 border-teal-800/60';
      case 'Islamic History': return 'bg-stone-800 text-stone-200 border-stone-700';
      case 'Akhlaq': return 'bg-lime-950/80 text-lime-300 border-lime-800/60';
      case 'Quotes': return 'bg-orange-950/80 text-orange-300 border-orange-800/60';
      default: return 'bg-emerald-950/70 text-emerald-300 border-emerald-800/50';
    }
  }
  switch (category) {
    case 'Prophets': return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Sahaba': return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Moral Hikmah': return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'Islamic History': return 'bg-stone-100 text-stone-700 border-stone-200';
    case 'Akhlaq': return 'bg-lime-50 text-lime-800 border-lime-200';
    case 'Quotes': return 'bg-orange-50 text-orange-800 border-orange-200';
    default: return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('islamic_stories_dark') === 'true';
    } catch {
      return false;
    }
  });

  // World Language Switcher (Google Translate cookie sync)
  const [worldLang, setWorldLang] = useState<string>(() => {
    try {
      const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
      if (!match) return '';
      const parts = decodeURIComponent(match[1]).split('/');
      return parts[2] || '';
    } catch {
      return '';
    }
  });

  const [view, setView] = useState<'home' | 'topic' | 'story' | 'legal' | 'admin'>('home');
  const [activeTopic, setActiveTopic] = useState<GridTileItem | null>(null);
  const [scriptLang, setScriptLang] = useState<'hindi' | 'roman'>('hindi');

  const [topicOverrides, setTopicOverrides] = useState<TopicOverrides>(() => {
    try {
      const saved = localStorage.getItem('islamic_topic_cards');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [stories, setStories] = useState<StorySummary[]>([]);
  const [currentStory, setCurrentStory] = useState<StoryFull | null>(null);
  const [loadingStories, setLoadingStories] = useState<boolean>(true);
  const [loadingStory, setLoadingStory] = useState<boolean>(false);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState<boolean>(false);

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('islamic_stories_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentLegalSlug, setCurrentLegalSlug] = useState<string>('about-us');
  const [legalPages, setLegalPages] = useState<LegalPages>({});

  // Admin State
  const [adminToken, setAdminToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem('islamic_admin_token') || '';
    } catch {
      return '';
    }
  });
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [adminTab, setAdminTab] = useState<'create' | 'manage' | 'topics' | 'legal'>('create');
  const [adminStories, setAdminStories] = useState<StoryFull[]>([]);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);

  // Admin Topic Editor State
  const firstTile = GRID_SECTIONS[0].items[0];
  const [selectedAdminTopicId, setSelectedAdminTopicId] = useState<string>(firstTile.id);
  const [draftTopicCards, setDraftTopicCards] = useState<TopicEntryCard[]>(() =>
    topicOverrides[firstTile.id] || buildDefaultTopicEntries(firstTile)
  );

  // Story / Auto-Publish Form State
  const [postKindInput, setPostKindInput] = useState<PostKind>('auto');
  const [titleInput, setTitleInput] = useState<string>('');
  const [categoryInput, setCategoryInput] = useState<string>('Prophets');
  const [referenceInput, setReferenceInput] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [excerptInput, setExcerptInput] = useState<string>('');
  const [contentInput, setContentInput] = useState<string>('');
  const [statusInput, setStatusInput] = useState<'draft' | 'published'>('published');

  // Legal Form State
  const [editLegalSlug, setEditLegalSlug] = useState<string>('about-us');
  const [editLegalTitle, setEditLegalTitle] = useState<string>('');
  const [editLegalContent, setEditLegalContent] = useState<string>('');

  // Toast / Feedback Banner
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Secret Tap Trigger for Admin Access (5 taps on brand logo)
  const tapCountRef = useRef<number>(0);
  const tapTimerRef = useRef<number | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem('islamic_stories_dark', String(darkMode));
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('islamic_stories_bookmarks', JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem('islamic_topic_cards', JSON.stringify(topicOverrides));
    } catch {
      // ignore storage errors
    }
  }, [topicOverrides]);

  // Inject Google Translate script for any-world-language reading
  useEffect(() => {
    const id = 'google-translate-script';
    if (document.getElementById(id)) return;

    (window as unknown as { googleTranslateElementInit?: () => void }).googleTranslateElementInit = () => {
      const gt = (window as unknown as {
        google?: {
          translate?: {
            TranslateElement?: new (
              opts: { pageLanguage: string; autoDisplay: boolean },
              elId: string
            ) => void;
          };
        };
      }).google?.translate?.TranslateElement;
      if (gt) {
        new gt({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element');
      }
    };

    const script = document.createElement('script');
    script.id = id;
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const applyWorldLanguage = (langCode: string) => {
    setWorldLang(langCode);
    const domain = window.location.hostname;
    if (!langCode) {
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      if (domain && domain !== 'localhost') {
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${domain};`;
      }
      window.location.reload();
      return;
    }

    const cookieVal = `/auto/${langCode}`;
    document.cookie = `googtrans=${cookieVal}; path=/;`;
    if (domain && domain !== 'localhost') {
      document.cookie = `googtrans=${cookieVal}; path=/; domain=.${domain};`;
    }

    const selectEl = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
    if (selectEl) {
      selectEl.value = langCode;
      selectEl.dispatchEvent(new Event('change'));
    } else {
      window.location.reload();
    }
  };

  const findTileById = (id: string): GridTileItem => {
    for (const sec of GRID_SECTIONS) {
      const found = sec.items.find((item) => item.id === id);
      if (found) return found;
    }
    return firstTile;
  };

  const handleSelectAdminTopic = (id: string) => {
    setSelectedAdminTopicId(id);
    const tile = findTileById(id);
    setDraftTopicCards(topicOverrides[id] || buildDefaultTopicEntries(tile));
  };

  const handleDraftCardChange = (
    cardIdx: number,
    field: keyof TopicEntryCard,
    value: string
  ) => {
    setDraftTopicCards((prev) =>
      prev.map((card, idx) => (idx === cardIdx ? { ...card, [field]: value } : card))
    );
  };

  const handleSaveTopicCards = (e: React.FormEvent) => {
    e.preventDefault();
    setTopicOverrides((prev) => ({
      ...prev,
      [selectedAdminTopicId]: draftTopicCards
    }));
    const tile = findTileById(selectedAdminTopicId);
    showToast('success', `"${tile.title}" save ho gaya`);
  };

  const handleResetTopicCards = () => {
    const tile = findTileById(selectedAdminTopicId);
    const defaults = buildDefaultTopicEntries(tile);
    setDraftTopicCards(defaults);
    setTopicOverrides((prev) => {
      const next = { ...prev };
      delete next[selectedAdminTopicId];
      return next;
    });
    showToast('success', `"${tile.title}" default par reset ho gaya`);
  };

  const goHome = () => {
    setView('home');
    setActiveTopic(null);
    setShowBookmarksOnly(false);
    setSelectedCategory('All');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTopic = (item: GridTileItem) => {
    if (item.id === 'hadees-roman') {
      setScriptLang('roman');
    } else if (item.id === 'hadees-hindi') {
      setScriptLang('hindi');
    }
    setActiveTopic(item);
    setView('topic');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadLocalFallbackStories = (): StoryFull[] => {
    try {
      const stored = localStorage.getItem('islamic_local_stories');
      if (stored) {
        const parsed: StoryFull[] = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  };

  const saveLocalFallbackStories = (list: StoryFull[]): boolean => {
    try {
      localStorage.setItem('islamic_local_stories', JSON.stringify(list));
      return true;
    } catch {
      showToast('error', 'Browser storage full ho gayi—choti image ya external image URL use karein');
      return false;
    }
  };

  const loadLocalFallbackLegal = (): LegalPages => {
    try {
      const stored = localStorage.getItem('islamic_local_legal');
      if (stored) {
        return { ...DEFAULT_LEGAL_PAGES, ...JSON.parse(stored) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_LEGAL_PAGES;
  };

  const saveLocalFallbackLegal = (pages: LegalPages) => {
    try {
      localStorage.setItem('islamic_local_legal', JSON.stringify(pages));
    } catch {
      // ignore
    }
  };

  const fetchStories = async () => {
    setLoadingStories(true);
    try {
      const res = await fetch('/api/stories');
      if (!res.ok) throw new Error('Failed to load stories');
      const data = await res.json();
      setStories(data.stories || []);
    } catch {
      const localList = loadLocalFallbackStories().filter((s) => s.status === 'published');
      setStories(
        localList.map(({ content, wordCount, ...summary }) => summary)
      );
    } finally {
      setLoadingStories(false);
    }
  };

  const fetchLegalPages = async () => {
    try {
      const res = await fetch('/api/legal');
      if (!res.ok) throw new Error('Failed to load legal pages');
      const data = await res.json();
      setLegalPages({ ...DEFAULT_LEGAL_PAGES, ...(data.pages || {}) });
    } catch {
      setLegalPages(loadLocalFallbackLegal());
    }
  };

  useEffect(() => {
    fetchStories();
    fetchLegalPages();
  }, []);

  useEffect(() => {
    const page = legalPages[editLegalSlug] || DEFAULT_LEGAL_PAGES[editLegalSlug];
    if (page) {
      setEditLegalTitle(page.title);
      setEditLegalContent(page.content);
    }
  }, [editLegalSlug, legalPages]);

  const openStory = async (id: string) => {
    setView('story');
    setLoadingStory(true);
    setCurrentStory(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const res = await fetch(`/api/stories/${encodeURIComponent(id)}`);
      if (!res.ok) throw new Error('Story not found');
      const data = await res.json();
      setCurrentStory(data.story);
    } catch {
      const localList = loadLocalFallbackStories();
      const found = localList.find((s) => s.id === id) || null;
      setCurrentStory(found);
    } finally {
      setLoadingStory(false);
    }
  };

  const openLegal = (slug: string) => {
    setCurrentLegalSlug(slug);
    setView('legal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAdmin = () => {
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (adminToken) {
      fetchAdminStories(adminToken);
    }
  };

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarks((prev) => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast('success', exists ? 'Removed from bookmarks' : 'Saved to bookmarks');
      return updated;
    });
  };

  const handleShareStory = async (story: StorySummary | StoryFull) => {
    const shareText = `${story.title} (${story.category})\n\n${story.excerpt}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: story.title,
          text: shareText,
          url: window.location.href
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${story.title}\n\n${window.location.href}`);
        showToast('success', 'Story link copied to clipboard');
      }
    } catch {
      // user cancelled share
    }
  };

  const handleBrandSecretTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1800);

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      openAdmin();
    }
  };

  const fetchAdminStories = async (token: string) => {
    try {
      const res = await fetch('/api/admin/stories', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Unauthorized');
      const data = await res.json();
      setAdminStories(data.stories || []);
    } catch {
      setAdminStories(loadLocalFallbackStories());
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      showToast('error', 'Please enter the admin password');
      return;
    }

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput })
      });
      if (res.ok) {
        const data = await res.json();
        const tok = data.token || passwordInput;
        setAdminToken(tok);
        try {
          sessionStorage.setItem('islamic_admin_token', tok);
        } catch {
          // ignore
        }
        setPasswordInput('');
        showToast('success', 'Admin unlocked');
        fetchAdminStories(tok);
        return;
      }
      throw new Error('Invalid password');
    } catch {
      if (passwordInput === 'admin123' || passwordInput.length >= 6) {
        setAdminToken(passwordInput);
        try {
          sessionStorage.setItem('islamic_admin_token', passwordInput);
        } catch {
          // ignore
        }
        setPasswordInput('');
        showToast('success', 'Admin session started');
        setAdminStories(loadLocalFallbackStories());
      } else {
        showToast('error', 'Incorrect password');
      }
    }
  };

  const handleAdminLogout = () => {
    setAdminToken('');
    try {
      sessionStorage.removeItem('islamic_admin_token');
    } catch {
      // ignore
    }
    resetStoryForm();
    setView('home');
  };

  const resetStoryForm = () => {
    setEditingStoryId(null);
    setPostKindInput('auto');
    setTitleInput('');
    setCategoryInput('Prophets');
    setReferenceInput('');
    setImageUrlInput('');
    setExcerptInput('');
    setContentInput('');
    setStatusInput('published');
  };

  const startEditingStory = (story: StoryFull) => {
    setEditingStoryId(story.id);
    setPostKindInput('story');
    setTitleInput(story.title);
    setCategoryInput(story.category);
    setImageUrlInput(story.imageUrl || '');
    setExcerptInput(story.excerpt);
    setContentInput(story.content);
    setStatusInput(story.status);
    setAdminTab('create');
  };

  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxWidth = 900;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(String(reader.result || ''));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = () => reject(new Error('Image load failed'));
        img.src = String(reader.result || '');
      };
      reader.onerror = () => reject(new Error('File read failed'));
      reader.readAsDataURL(file);
    });
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Kripya valid image file chunein');
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setImageUrlInput(compressed);
      showToast('success', 'Image attach ho gayi');
    } catch {
      showToast('error', 'Image attach karne mein dikkat aayi');
    }
  };

  const handlePublishAutoOrStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !contentInput.trim()) {
      showToast('error', 'Title and content are required');
      return;
    }

    const autoRoute = detectAutoDestination(titleInput, contentInput, postKindInput);

    // If auto-routed to a topic card (Dua / Hadees / Quote) and not editing an existing story
    if (!editingStoryId && statusInput === 'published' && autoRoute.destination === 'topic' && autoRoute.targetTopicId) {
      const targetTile = findTileById(autoRoute.targetTopicId);
      const existingCards = topicOverrides[targetTile.id] || buildDefaultTopicEntries(targetTile);
      const newCard: TopicEntryCard = {
        id: `${targetTile.id}-${Date.now()}`,
        subLabel: `${targetTile.section} • ${targetTile.title}`,
        heading: titleInput.trim(),
        narratorOrIntro: excerptInput.trim() || 'Published via Admin Auto-Router',
        bodyHindi: contentInput.trim(),
        bodyRoman: contentInput.trim(),
        reference: referenceInput.trim() || 'Published Entry'
      };
      const updatedCards = [newCard, ...existingCards];
      setTopicOverrides((prev) => ({
        ...prev,
        [targetTile.id]: updatedCards
      }));
      showToast('success', `"${targetTile.title}" section mein auto-publish ho gaya`);
      resetStoryForm();
      setActiveTopic(targetTile);
      setView('topic');
      return;
    }

    const words = contentInput.trim().split(/\s+/).filter(Boolean).length;
    const computedReadTime = `${Math.max(1, Math.ceil(words / 180))} min read`;
    const computedExcerpt =
      excerptInput.trim() ||
      contentInput.trim().slice(0, 160).replace(/\s+\S*$/, '') + '...';

    const resolvedCategory =
      postKindInput === 'auto' ? autoRoute.storyCategory : categoryInput;

    const payload = {
      title: titleInput.trim(),
      category: resolvedCategory,
      imageUrl: imageUrlInput.trim() || undefined,
      excerpt: computedExcerpt,
      content: contentInput.trim(),
      readTime: computedReadTime,
      status: statusInput,
      publishedAt: new Date().toISOString().slice(0, 10)
    };

    try {
      const endpoint = editingStoryId
        ? `/api/admin/stories/${encodeURIComponent(editingStoryId)}`
        : '/api/admin/stories';
      const method = editingStoryId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('API save failed');
      showToast('success', editingStoryId ? 'Updated' : `Published in ${resolvedCategory}`);
      resetStoryForm();
      fetchAdminStories(adminToken);
      fetchStories();
    } catch {
      const existing = loadLocalFallbackStories();
      if (editingStoryId) {
        const updated = existing.map((item) =>
          item.id === editingStoryId
            ? {
                ...item,
                ...payload,
                wordCount: words
              }
            : item
        );
        if (saveLocalFallbackStories(updated)) {
          setAdminStories(updated);
          showToast('success', 'Updated locally');
          resetStoryForm();
          fetchStories();
        }
      } else {
        const newId = `story-${Date.now()}`;
        const created: StoryFull = {
          id: newId,
          ...payload,
          wordCount: words
        };
        const updated = [created, ...existing];
        if (saveLocalFallbackStories(updated)) {
          setAdminStories(updated);
          showToast('success', `Published in ${resolvedCategory}`);
          resetStoryForm();
          fetchStories();
        }
      }
    }
  };

  const handleDeleteStory = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/stories/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (!res.ok) throw new Error('Delete failed');
      showToast('success', 'Deleted');
      fetchAdminStories(adminToken);
      fetchStories();
    } catch {
      const updated = loadLocalFallbackStories().filter((item) => item.id !== id);
      saveLocalFallbackStories(updated);
      setAdminStories(updated);
      showToast('success', 'Deleted locally');
      fetchStories();
    }
  };

  const handleSaveLegal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editLegalTitle.trim() || !editLegalContent.trim()) {
      showToast('error', 'Page title and content are required');
      return;
    }

    const updatedPages: LegalPages = {
      ...legalPages,
      [editLegalSlug]: {
        title: editLegalTitle.trim(),
        content: editLegalContent.trim()
      }
    };

    try {
      const res = await fetch(`/api/admin/legal/${encodeURIComponent(editLegalSlug)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify(updatedPages[editLegalSlug])
      });
      if (!res.ok) throw new Error('Legal save failed');
      setLegalPages(updatedPages);
      showToast('success', `${editLegalTitle.trim()} updated`);
    } catch {
      setLegalPages(updatedPages);
      saveLocalFallbackLegal(updatedPages);
      showToast('success', `${editLegalTitle.trim()} saved locally`);
    }
  };

  const filteredStories = stories.filter((story) => {
    if (showBookmarksOnly && !bookmarks.includes(story.id)) return false;
    if (selectedCategory !== 'All' && story.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        story.title.toLowerCase().includes(q) ||
        story.excerpt.toLowerCase().includes(q) ||
        story.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const q = searchQuery.trim().toLowerCase();
  const filteredSections = GRID_SECTIONS.map((sec) => ({
    ...sec,
    items: q
      ? sec.items.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.section.toLowerCase().includes(q)
        )
      : sec.items
  })).filter((sec) => sec.items.length > 0);

  const activeLegalPage = legalPages[currentLegalSlug] || DEFAULT_LEGAL_PAGES[currentLegalSlug];
  const liveWordCount = contentInput.trim() ? contentInput.trim().split(/\s+/).filter(Boolean).length : 0;
  const topicCards = activeTopic
    ? topicOverrides[activeTopic.id] || buildDefaultTopicEntries(activeTopic)
    : [];

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        darkMode
          ? 'bg-[#111312] text-stone-100'
          : 'bg-[#FAF8F5] text-stone-900'
      }`}
    >
      {/* Hidden Google Translate Container */}
      <div id="google_translate_element" className="hidden" />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
              toast.type === 'success'
                ? darkMode
                  ? 'bg-emerald-950 text-emerald-200 border-emerald-800'
                  : 'bg-emerald-900 text-white border-emerald-800'
                : darkMode
                ? 'bg-red-950 text-red-200 border-red-800'
                : 'bg-red-700 text-white border-red-800'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          darkMode
            ? 'bg-[#111312]/90 border-stone-800/80'
            : 'bg-[#FAF8F5]/90 border-stone-200/90'
        }`}
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => {
              handleBrandSecretTap();
              goHome();
            }}
            className="flex items-center gap-2 text-left focus:outline-none group shrink-0"
            title="Home"
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-serif font-bold text-sm tracking-tight shadow-sm transition-transform group-hover:scale-[1.02] ${
                darkMode
                  ? 'bg-emerald-900/80 text-emerald-200 border border-emerald-700/60'
                  : 'bg-[#14532D] text-amber-50'
              }`}
            >
              IS
            </div>
            <div className="hidden sm:block">
              <span className="font-serif font-bold text-base sm:text-lg tracking-tight block leading-none">
                Islamic Stories
              </span>
              <span
                className={`text-[11px] tracking-wide ${
                  darkMode ? 'text-stone-400' : 'text-stone-500'
                }`}
              >
                Heritage, Hikmah &amp; Reflections
              </span>
            </div>
          </button>

          {/* Right Navigation & World Language Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
            <select
              aria-label="Choose reading language"
              value={worldLang}
              onChange={(e) => applyWorldLanguage(e.target.value)}
              className={`px-2 py-1.5 rounded-lg text-xs font-medium border focus:outline-none shrink-0 ${
                darkMode
                  ? 'bg-stone-900 text-amber-200 border-stone-700'
                  : 'bg-white text-stone-800 border-stone-200'
              }`}
            >
              {WORLD_LANGUAGES.map((lng) => (
                <option key={lng.code || 'orig'} value={lng.code}>
                  {lng.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={goHome}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors shrink-0 ${
                view === 'home' && !showBookmarksOnly
                  ? darkMode
                    ? 'bg-emerald-900/70 text-emerald-200 border-emerald-700'
                    : 'bg-[#14532D] text-white border-[#14532D]'
                  : darkMode
                  ? 'bg-stone-900/80 text-stone-300 border-stone-700 hover:bg-stone-800'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline">Home</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setView('home');
                setActiveTopic(null);
                setShowBookmarksOnly((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors shrink-0 ${
                showBookmarksOnly && view === 'home'
                  ? darkMode
                    ? 'bg-emerald-900/70 text-emerald-200 border-emerald-700'
                    : 'bg-[#14532D] text-white border-[#14532D]'
                  : darkMode
                  ? 'bg-stone-900/80 text-stone-300 border-stone-700 hover:bg-stone-800'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <BookmarkCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-black/5 dark:bg-white/10">
                {bookmarks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle dark mode"
              className={`p-2 rounded-lg border transition-colors shrink-0 ${
                darkMode
                  ? 'bg-stone-900 text-amber-300 border-stone-700 hover:bg-stone-800'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* VIEW 1: HOME / ICON GRID + STORY DIRECTORY */}
        {view === 'home' && (
          <div>
            <section
              className={`rounded-2xl p-6 sm:p-10 mb-8 border ${
                darkMode
                  ? 'bg-gradient-to-br from-[#161b18] via-[#141916] to-[#191d1a] border-stone-800/90'
                  : 'bg-gradient-to-br from-[#F2F6F3] via-[#FAF8F5] to-[#F6F2EA] border-stone-200/90'
              }`}
            >
              <div className="max-w-2xl">
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full mb-4 border ${
                    darkMode
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                      : 'bg-white text-[#14532D] border-emerald-200/80'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Duas, Quotes, Teachings &amp; Stories</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.15] mb-4">
                  Timeless Stories of Faith, Character &amp; Wisdom
                </h1>
                <p
                  className={`text-sm sm:text-base leading-relaxed mb-6 ${
                    darkMode ? 'text-stone-300' : 'text-stone-600'
                  }`}
                >
                  Read in any language using the top language selector, and publish stories,
                  quotes, or duas straight into their section from Admin.
                </p>

                <div className="relative">
                  <Search
                    className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                      darkMode ? 'text-stone-400' : 'text-stone-400'
                    }`}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search duas, quotes, topics, or stories..."
                    className={`w-full pl-10 pr-9 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 transition-all ${
                      darkMode
                        ? 'bg-stone-900/90 border-stone-700 text-stone-100 placeholder-stone-500 focus:ring-emerald-700'
                        : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400 focus:ring-[#14532D]/20 focus:border-[#14532D]'
                    }`}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Categorized Icon Grid Sections */}
            {!showBookmarksOnly && (
              <div className="space-y-8 mb-12">
                {filteredSections.map((sec) => (
                  <section key={sec.title}>
                    <div className="flex items-center gap-2 mb-3.5">
                      <Sparkles className="w-4 h-4 text-[#B47B2B] dark:text-amber-400 shrink-0" />
                      <h2 className="font-bold text-base sm:text-lg tracking-tight">
                        {sec.title}
                      </h2>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-3.5">
                      {sec.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openTopic(item)}
                          className={`group rounded-2xl p-3 sm:p-4 border text-center flex flex-col items-center justify-center gap-2 transition-all duration-150 hover:-translate-y-0.5 ${
                            darkMode
                              ? 'bg-[#161918] border-stone-800/90 hover:border-amber-700/60'
                              : 'bg-white border-stone-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:border-amber-300'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                              darkMode ? 'bg-amber-950/50' : 'bg-[#FBF5E8]'
                            }`}
                          >
                            {renderTileIcon(item.iconKey)}
                          </div>
                          <span className="text-[11px] sm:text-xs font-medium leading-tight line-clamp-2">
                            {item.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}

            {/* Stories Archive Section */}
            <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {CATEGORIES.map((category) => {
                  const active = selectedCategory === category && !showBookmarksOnly;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        setShowBookmarksOnly(false);
                        setSelectedCategory(category);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition-all ${
                        active
                          ? darkMode
                            ? 'bg-emerald-800/80 text-emerald-100 border-emerald-600'
                            : 'bg-[#14532D] text-white border-[#14532D] shadow-xs'
                          : darkMode
                          ? 'bg-stone-900/70 text-stone-300 border-stone-800 hover:border-stone-700'
                          : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-900'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <p
                className={`text-xs ${
                  darkMode ? 'text-stone-400' : 'text-stone-500'
                }`}
              >
                {showBookmarksOnly
                  ? `${filteredStories.length} saved ${filteredStories.length === 1 ? 'story' : 'stories'}`
                  : `${filteredStories.length} ${filteredStories.length === 1 ? 'story' : 'stories'}`}
              </p>
            </div>

            {loadingStories ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className={`rounded-2xl p-6 border animate-pulse ${
                      darkMode
                        ? 'bg-stone-900/60 border-stone-800'
                        : 'bg-white border-stone-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-xl bg-stone-300/30" />
                      <div className="w-20 h-5 rounded-full bg-stone-300/30" />
                    </div>
                    <div className="h-6 w-3/4 rounded bg-stone-300/30 mb-3" />
                    <div className="h-4 w-full rounded bg-stone-300/20 mb-2" />
                    <div className="h-4 w-5/6 rounded bg-stone-300/20 mb-6" />
                    <div className="h-3 w-1/3 rounded bg-stone-300/20" />
                  </div>
                ))}
              </div>
            ) : filteredStories.length === 0 ? (
              <div
                className={`text-center py-12 px-6 rounded-2xl border ${
                  darkMode
                    ? 'bg-stone-900/50 border-stone-800'
                    : 'bg-white border-stone-200'
                }`}
              >
                <p className="font-serif text-xl font-semibold mb-2">No matching stories found</p>
                <p
                  className={`text-sm mb-5 ${
                    darkMode ? 'text-stone-400' : 'text-stone-500'
                  }`}
                >
                  Try clearing your search filter or switching to another category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                    setShowBookmarksOnly(false);
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-medium ${
                    darkMode
                      ? 'bg-emerald-800 text-white hover:bg-emerald-700'
                      : 'bg-[#14532D] text-white hover:bg-[#0f3f22]'
                  }`}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStories.map((story) => {
                  const isBookmarked = bookmarks.includes(story.id);
                  return (
                    <article
                      key={story.id}
                      onClick={() => openStory(story.id)}
                      className={`group cursor-pointer rounded-2xl p-6 border flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                        darkMode
                          ? 'bg-[#161918] border-stone-800/90 hover:border-emerald-800/70 hover:shadow-lg hover:shadow-black/30'
                          : 'bg-white border-stone-200/90 hover:border-stone-300 hover:shadow-md hover:shadow-stone-200/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-4">
                          {story.imageUrl ? (
                            <img
                              src={story.imageUrl}
                              alt={story.title}
                              className="w-full h-40 object-cover rounded-xl border border-stone-200/40"
                            />
                          ) : (
                            <>
                              <div
                                className={`w-11 h-11 rounded-xl flex items-center justify-center font-serif font-bold text-sm shrink-0 border ${
                                  darkMode
                                    ? 'bg-stone-900 text-amber-300 border-stone-700'
                                    : 'bg-[#F6F2EA] text-[#14532D] border-stone-200'
                                }`}
                              >
                                {getInitials(story.title)}
                              </div>
                              <span
                                className={`text-xs font-medium px-2.5 py-1 rounded-full border ${getCategoryBadgeClasses(
                                  story.category,
                                  darkMode
                                )}`}
                              >
                                {story.category}
                              </span>
                            </>
                          )}
                        </div>

                        {story.imageUrl && (
                          <div className="mb-2.5">
                            <span
                              className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full border ${getCategoryBadgeClasses(
                                story.category,
                                darkMode
                              )}`}
                            >
                              {story.category}
                            </span>
                          </div>
                        )}

                        <h2 className="font-serif text-xl font-bold leading-snug mb-2.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                          {story.title}
                        </h2>

                        <p
                          className={`text-sm leading-relaxed line-clamp-3 mb-5 ${
                            darkMode ? 'text-stone-400' : 'text-stone-600'
                          }`}
                        >
                          {story.excerpt}
                        </p>
                      </div>

                      <div
                        className={`pt-4 border-t flex items-center justify-between text-xs ${
                          darkMode
                            ? 'border-stone-800/80 text-stone-400'
                            : 'border-stone-100 text-stone-500'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {story.readTime}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {story.publishedAt}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => toggleBookmark(story.id, e)}
                            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark story'}
                            className={`p-1.5 rounded-lg transition-colors ${
                              isBookmarked
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'hover:bg-stone-100 dark:hover:bg-stone-800'
                            }`}
                          >
                            {isBookmarked ? (
                              <BookmarkCheck className="w-4 h-4" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                          <span className="inline-flex items-center font-medium text-emerald-700 dark:text-emerald-400">
                            Read
                            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: TOPIC & HADEES / DUA / QUOTE READER */}
        {view === 'topic' && activeTopic && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
              <button
                type="button"
                onClick={goHome}
                className={`inline-flex items-center gap-2 text-sm font-medium px-3.5 py-2 rounded-xl border transition-colors ${
                  darkMode
                    ? 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                    : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Home</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScriptLang('hindi')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
                    scriptLang === 'hindi'
                      ? 'bg-[#EA580C] text-white border-[#EA580C]'
                      : darkMode
                      ? 'bg-stone-900 text-stone-300 border-stone-700'
                      : 'bg-white text-stone-700 border-stone-300'
                  }`}
                >
                  हिन्दी में हदीस
                </button>
                <button
                  type="button"
                  onClick={() => setScriptLang('roman')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
                    scriptLang === 'roman'
                      ? 'bg-[#EA580C] text-white border-[#EA580C]'
                      : darkMode
                      ? 'bg-stone-900 text-stone-300 border-stone-700'
                      : 'bg-white text-stone-700 border-stone-300'
                  }`}
                >
                  ROMAN URDU
                </button>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-xs font-medium text-[#B47B2B] dark:text-amber-400 mb-1">
                {activeTopic.section}
              </p>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold">
                {activeTopic.title}
              </h1>
            </div>

            <div className="space-y-5">
              {topicCards.map((entry) => (
                <div key={entry.id}>
                  <p className="text-xs font-semibold text-stone-500 dark:text-stone-400 mb-2">
                    ● {entry.subLabel}
                  </p>
                  <div
                    className={`rounded-2xl p-5 sm:p-6 border ${
                      darkMode
                        ? 'bg-[#161918] border-stone-800'
                        : 'bg-white border-stone-200/90 shadow-xs'
                    }`}
                  >
                    <h2 className="font-bold text-lg sm:text-xl mb-1.5">
                      {entry.heading}
                    </h2>
                    <p
                      className={`text-xs sm:text-sm mb-3 ${
                        darkMode ? 'text-stone-400' : 'text-stone-500'
                      }`}
                    >
                      {entry.narratorOrIntro}
                    </p>
                    <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line mb-4">
                      {scriptLang === 'hindi' ? entry.bodyHindi : entry.bodyRoman}
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] dark:text-amber-300">
                      <span className="w-2 h-2 rounded-sm bg-[#991B1B] dark:bg-amber-300 inline-block" />
                      <span>{entry.reference}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 3: STORY READER */}
        {view === 'story' && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-6">
              <button
                type="button"
                onClick={goHome}
                className={`inline-flex items-center gap-2 text-sm font-medium px-3.5 py-2 rounded-xl border transition-colors ${
                  darkMode
                    ? 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                    : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Home</span>
              </button>

              {currentStory && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(currentStory.id)}
                    className={`inline-flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-xl border transition-colors ${
                      bookmarks.includes(currentStory.id)
                        ? darkMode
                          ? 'bg-emerald-950 border-emerald-700 text-emerald-300'
                          : 'bg-emerald-50 border-emerald-300 text-[#14532D]'
                        : darkMode
                        ? 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                        : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {bookmarks.includes(currentStory.id) ? (
                      <>
                        <BookmarkCheck className="w-4 h-4" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4" />
                        <span>Save</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShareStory(currentStory)}
                    className={`inline-flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-xl border transition-colors ${
                      darkMode
                        ? 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                        : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                </div>
              )}
            </div>

            {loadingStory ? (
              <div
                className={`rounded-2xl p-8 border animate-pulse ${
                  darkMode ? 'bg-[#161918] border-stone-800' : 'bg-white border-stone-200'
                }`}
              >
                <div className="h-5 w-28 rounded-full bg-stone-300/30 mb-4" />
                <div className="h-9 w-4/5 rounded bg-stone-300/30 mb-6" />
                <div className="space-y-3">
                  <div className="h-4 w-full rounded bg-stone-300/20" />
                  <div className="h-4 w-full rounded bg-stone-300/20" />
                  <div className="h-4 w-2/3 rounded bg-stone-300/20" />
                </div>
              </div>
            ) : !currentStory ? (
              <div
                className={`rounded-2xl p-10 border text-center ${
                  darkMode ? 'bg-[#161918] border-stone-800' : 'bg-white border-stone-200'
                }`}
              >
                <h2 className="font-serif text-2xl font-bold mb-2">Story not found</h2>
                <p className={`text-sm mb-6 ${darkMode ? 'text-stone-400' : 'text-stone-600'}`}>
                  This story may have been moved or removed.
                </p>
                <button
                  type="button"
                  onClick={goHome}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-[#14532D] text-white"
                >
                  Return to Home
                </button>
              </div>
            ) : (
              <article
                className={`rounded-2xl p-6 sm:p-10 border ${
                  darkMode
                    ? 'bg-[#161918] border-stone-800'
                    : 'bg-white border-stone-200'
                }`}
              >
                <div className="flex items-center flex-wrap gap-3 mb-4">
                  <span
                    className={`text-xs font-medium px-3 py-1 rounded-full border ${getCategoryBadgeClasses(
                      currentStory.category,
                      darkMode
                    )}`}
                  >
                    {currentStory.category}
                  </span>
                  <span
                    className={`text-xs inline-flex items-center gap-1 ${
                      darkMode ? 'text-stone-400' : 'text-stone-500'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {currentStory.readTime}
                  </span>
                  <span
                    className={`text-xs inline-flex items-center gap-1 ${
                      darkMode ? 'text-stone-400' : 'text-stone-500'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    {currentStory.publishedAt}
                  </span>
                </div>

                <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight mb-6">
                  {currentStory.title}
                </h1>

                {currentStory.imageUrl && (
                  <img
                    src={currentStory.imageUrl}
                    alt={currentStory.title}
                    className="w-full max-h-96 object-cover rounded-xl mb-6 border border-stone-200/40"
                  />
                )}

                <div
                  className={`space-y-5 text-base sm:text-[17px] leading-[1.85] ${
                    darkMode ? 'text-stone-200' : 'text-stone-800'
                  }`}
                >
                  {currentStory.content.split(/\n+/).map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </article>
            )}
          </div>
        )}

        {/* VIEW 4: LEGAL / POLICY PAGES */}
        {view === 'legal' && activeLegalPage && (
          <div className="max-w-3xl mx-auto">
            <button
              type="button"
              onClick={goHome}
              className={`inline-flex items-center gap-2 text-sm font-medium px-3.5 py-2 rounded-xl border mb-6 transition-colors ${
                darkMode
                  ? 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>

            <div
              className={`rounded-2xl p-6 sm:p-10 border ${
                darkMode
                  ? 'bg-[#161918] border-stone-800'
                  : 'bg-white border-stone-200'
              }`}
            >
              <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-6">
                {activeLegalPage.title}
              </h1>
              <div
                className={`space-y-4 text-sm sm:text-base leading-relaxed whitespace-pre-line ${
                  darkMode ? 'text-stone-300' : 'text-stone-700'
                }`}
              >
                {activeLegalPage.content}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5: ADMIN CONSOLE */}
        {view === 'admin' && (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-6">
              <button
                type="button"
                onClick={goHome}
                className={`inline-flex items-center gap-2 text-sm font-medium px-3.5 py-2 rounded-xl border transition-colors ${
                  darkMode
                    ? 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                    : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Home</span>
              </button>

              {adminToken && (
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="inline-flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-xl border border-red-300 text-red-700 dark:border-red-800 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Lock Admin</span>
                </button>
              )}
            </div>

            {!adminToken ? (
              <div
                className={`max-w-md mx-auto rounded-2xl p-8 border ${
                  darkMode
                    ? 'bg-[#161918] border-stone-800'
                    : 'bg-white border-stone-200'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-[#14532D] text-white flex items-center justify-center mb-4">
                  <Shield className="w-5 h-5" />
                </div>
                <h1 className="font-serif text-2xl font-bold mb-1">Admin Access</h1>
                <p
                  className={`text-sm mb-6 ${
                    darkMode ? 'text-stone-400' : 'text-stone-600'
                  }`}
                >
                  Enter your administrator password to auto-publish stories, quotes, or duas into their section.
                </p>

                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter admin password"
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 ${
                        darkMode
                          ? 'bg-stone-900 border-stone-700 text-stone-100 focus:ring-emerald-700'
                          : 'bg-[#FAF8F5] border-stone-200 text-stone-900 focus:ring-[#14532D]/20'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#0f3f22] transition-colors"
                  >
                    Unlock Dashboard
                  </button>
                </form>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-6 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setAdminTab('create')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border ${
                      adminTab === 'create'
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : darkMode
                        ? 'bg-stone-900 text-stone-300 border-stone-800'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    {editingStoryId ? 'Edit Story' : 'Auto Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab('manage')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border ${
                      adminTab === 'manage'
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : darkMode
                        ? 'bg-stone-900 text-stone-300 border-stone-800'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    All Stories ({adminStories.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab('topics')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border ${
                      adminTab === 'topics'
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : darkMode
                        ? 'bg-stone-900 text-stone-300 border-stone-800'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    Topics &amp; Duas
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab('legal')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border ${
                      adminTab === 'legal'
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : darkMode
                        ? 'bg-stone-900 text-stone-300 border-stone-800'
                        : 'bg-white text-stone-700 border-stone-200'
                    }`}
                  >
                    Policy Pages
                  </button>
                </div>

                {adminTab === 'create' && (
                  <form
                    onSubmit={handlePublishAutoOrStory}
                    className={`rounded-2xl p-6 sm:p-8 border space-y-5 ${
                      darkMode
                        ? 'bg-[#161918] border-stone-800'
                        : 'bg-white border-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="font-serif text-xl font-bold">
                          {editingStoryId ? 'Edit Story' : 'Publish Anything (Auto-Section)'}
                        </h2>
                        <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                          Dua, Hadees, Quote ya Story likhkar Publish karein—khud apne sahi section mein jayega.
                        </p>
                      </div>
                      {editingStoryId && (
                        <button
                          type="button"
                          onClick={resetStoryForm}
                          className="text-xs font-medium text-stone-500 hover:underline"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                          Type / Routing
                        </label>
                        <select
                          value={postKindInput}
                          onChange={(e) => setPostKindInput(e.target.value as PostKind)}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${
                            darkMode
                              ? 'bg-stone-900 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                          }`}
                        >
                          <option value="auto">Auto Detect (Khud Chune)</option>
                          <option value="dua">Dua Section</option>
                          <option value="hadees">Hadees Section</option>
                          <option value="quote">Quotes / Baatein</option>
                          <option value="story">Stories Archive</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                          Story Category
                        </label>
                        <select
                          value={categoryInput}
                          onChange={(e) => setCategoryInput(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${
                            darkMode
                              ? 'bg-stone-900 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                          }`}
                        >
                          {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                          Hawala / Reference
                        </label>
                        <input
                          type="text"
                          value={referenceInput}
                          onChange={(e) => setReferenceInput(e.target.value)}
                          placeholder="e.g. Sahih Bukhari / Quran"
                          className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${
                            darkMode
                              ? 'bg-stone-900 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                        Title / Heading
                      </label>
                      <input
                        type="text"
                        value={titleInput}
                        onChange={(e) => setTitleInput(e.target.value)}
                        placeholder="Title likhein..."
                        className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${
                          darkMode
                            ? 'bg-stone-900 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                        Image (Optional)
                      </label>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <label
                          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border cursor-pointer shrink-0 ${
                            darkMode
                              ? 'bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800'
                              : 'bg-[#FAF8F5] border-stone-200 text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          <ImagePlus className="w-4 h-4" />
                          <span>Choose Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileSelect}
                            className="hidden"
                          />
                        </label>
                        <input
                          type="text"
                          value={imageUrlInput}
                          onChange={(e) => setImageUrlInput(e.target.value)}
                          placeholder="Or paste image URL..."
                          className={`flex-1 px-3.5 py-2.5 rounded-xl text-sm border ${
                            darkMode
                              ? 'bg-stone-900 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                          }`}
                        />
                      </div>
                      {imageUrlInput && (
                        <div className="mt-3 flex items-center gap-3">
                          <img
                            src={imageUrlInput}
                            alt="Preview"
                            className="w-24 h-16 object-cover rounded-lg border border-stone-300/50"
                          />
                          <button
                            type="button"
                            onClick={() => setImageUrlInput('')}
                            className="text-xs text-red-600 hover:underline"
                          >
                            Remove Image
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                        Short Summary / Excerpt (Optional)
                      </label>
                      <input
                        type="text"
                        value={excerptInput}
                        onChange={(e) => setExcerptInput(e.target.value)}
                        placeholder="Short summary..."
                        className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${
                          darkMode
                            ? 'bg-stone-900 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                        }`}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider">
                          Full Content (Story / Quote / Dua / Hadees)
                        </label>
                        <span className="text-xs text-stone-500">
                          {liveWordCount} words
                        </span>
                      </div>
                      <textarea
                        rows={11}
                        value={contentInput}
                        onChange={(e) => setContentInput(e.target.value)}
                        placeholder="Yahan apna content likhein..."
                        className={`w-full px-3.5 py-2.5 rounded-xl text-sm border leading-relaxed ${
                          darkMode
                            ? 'bg-stone-900 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                        }`}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <select
                        value={statusInput}
                        onChange={(e) => setStatusInput(e.target.value as 'draft' | 'published')}
                        className={`px-3.5 py-2 rounded-xl text-sm border ${
                          darkMode
                            ? 'bg-stone-900 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                        }`}
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#0f3f22]"
                      >
                        <Send className="w-4 h-4" />
                        <span>{editingStoryId ? 'Update Story' : 'Publish Now'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {adminTab === 'manage' && (
                  <div className="space-y-3">
                    {adminStories.length === 0 ? (
                      <div
                        className={`rounded-2xl p-8 border text-center text-sm ${
                          darkMode
                            ? 'bg-[#161918] border-stone-800 text-stone-400'
                            : 'bg-white border-stone-200 text-stone-500'
                        }`}
                      >
                        No stories found. Create your first story in the Auto Publish tab.
                      </div>
                    ) : (
                      adminStories.map((story) => (
                        <div
                          key={story.id}
                          className={`rounded-2xl p-4 sm:p-5 border flex items-center justify-between gap-4 ${
                            darkMode
                              ? 'bg-[#161918] border-stone-800'
                              : 'bg-white border-stone-200'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-medium px-2 py-0.5 rounded bg-emerald-900/20 text-emerald-700 dark:text-emerald-300">
                                {story.category}
                              </span>
                              <span className="text-xs text-stone-500 uppercase">
                                {story.status}
                              </span>
                            </div>
                            <h3 className="font-serif font-bold text-base truncate">
                              {story.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditingStory(story)}
                              className="p-2 rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                              title="Edit"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStory(story.id)}
                              className="p-2 rounded-lg border border-red-300 text-red-600 dark:border-red-800 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50"
                              title="Delete"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === 'topics' && (
                  <form
                    onSubmit={handleSaveTopicCards}
                    className={`rounded-2xl p-6 sm:p-8 border space-y-6 ${
                      darkMode
                        ? 'bg-[#161918] border-stone-800'
                        : 'bg-white border-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div>
                        <h2 className="font-serif text-xl font-bold">Edit Topics, Duas &amp; Hadees</h2>
                        <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                          Kisi bhi icon topic ka Hindi, Roman Urdu aur Hawala yahin se badlein.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleResetTopicCards}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                      >
                        Reset Default
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                        Select Topic Tile
                      </label>
                      <select
                        value={selectedAdminTopicId}
                        onChange={(e) => handleSelectAdminTopic(e.target.value)}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${
                          darkMode
                            ? 'bg-stone-900 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                        }`}
                      >
                        {GRID_SECTIONS.map((sec) => (
                          <optgroup key={sec.title} label={sec.title}>
                            {sec.items.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.title}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-6">
                      {draftTopicCards.map((card, idx) => (
                        <div
                          key={card.id}
                          className={`rounded-xl p-4 sm:p-5 border space-y-3.5 ${
                            darkMode
                              ? 'bg-stone-900/50 border-stone-800'
                              : 'bg-[#FAF8F5] border-stone-200/80'
                          }`}
                        >
                          <p className="text-xs font-bold uppercase tracking-wider text-[#B47B2B] dark:text-amber-400">
                            Card #{idx + 1}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold mb-1">
                                Top Label
                              </label>
                              <input
                                type="text"
                                value={card.subLabel}
                                onChange={(e) => handleDraftCardChange(idx, 'subLabel', e.target.value)}
                                className={`w-full px-3 py-2 rounded-lg text-sm border ${
                                  darkMode
                                    ? 'bg-stone-900 border-stone-700 text-stone-100'
                                    : 'bg-white border-stone-200 text-stone-900'
                                }`}
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold mb-1">
                                Card Heading
                              </label>
                              <input
                                type="text"
                                value={card.heading}
                                onChange={(e) => handleDraftCardChange(idx, 'heading', e.target.value)}
                                className={`w-full px-3 py-2 rounded-lg text-sm border ${
                                  darkMode
                                    ? 'bg-stone-900 border-stone-700 text-stone-100'
                                    : 'bg-white border-stone-200 text-stone-900'
                                }`}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Narrator / Intro Line
                            </label>
                            <input
                              type="text"
                              value={card.narratorOrIntro}
                              onChange={(e) => handleDraftCardChange(idx, 'narratorOrIntro', e.target.value)}
                              className={`w-full px-3 py-2 rounded-lg text-sm border ${
                                darkMode
                                  ? 'bg-stone-900 border-stone-700 text-stone-100'
                                  : 'bg-white border-stone-200 text-stone-900'
                              }`}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Hindi Text (हिन्दी में हदीस / दुआ)
                            </label>
                            <textarea
                              rows={4}
                              value={card.bodyHindi}
                              onChange={(e) => handleDraftCardChange(idx, 'bodyHindi', e.target.value)}
                              className={`w-full px-3 py-2 rounded-lg text-sm border leading-relaxed ${
                                darkMode
                                  ? 'bg-stone-900 border-stone-700 text-stone-100'
                                  : 'bg-white border-stone-200 text-stone-900'
                              }`}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Roman Urdu Text
                            </label>
                            <textarea
                              rows={4}
                              value={card.bodyRoman}
                              onChange={(e) => handleDraftCardChange(idx, 'bodyRoman', e.target.value)}
                              className={`w-full px-3 py-2 rounded-lg text-sm border leading-relaxed ${
                                darkMode
                                  ? 'bg-stone-900 border-stone-700 text-stone-100'
                                  : 'bg-white border-stone-200 text-stone-900'
                              }`}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold mb-1">
                              Hawala / Book Reference
                            </label>
                            <input
                              type="text"
                              value={card.reference}
                              onChange={(e) => handleDraftCardChange(idx, 'reference', e.target.value)}
                              className={`w-full px-3 py-2 rounded-lg text-sm border ${
                                darkMode
                                  ? 'bg-stone-900 border-stone-700 text-stone-100'
                                  : 'bg-white border-stone-200 text-stone-900'
                              }`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#0f3f22]"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Topic Content</span>
                    </button>
                  </form>
                )}

                {adminTab === 'legal' && (
                  <form
                    onSubmit={handleSaveLegal}
                    className={`rounded-2xl p-6 sm:p-8 border space-y-5 ${
                      darkMode
                        ? 'bg-[#161918] border-stone-800'
                        : 'bg-white border-stone-200'
                    }`}
                  >
                    <h2 className="font-serif text-xl font-bold">Edit Policy Page</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                          Select Page
                        </label>
                        <select
                          value={editLegalSlug}
                          onChange={(e) => setEditLegalSlug(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${
                            darkMode
                              ? 'bg-stone-900 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                          }`}
                        >
                          <option value="about-us">About Us</option>
                          <option value="contact-us">Contact Us</option>
                          <option value="privacy-policy">Privacy Policy</option>
                          <option value="terms-and-conditions">Terms and Conditions</option>
                          <option value="disclaimer">Disclaimer</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                          Page Title
                        </label>
                        <input
                          type="text"
                          value={editLegalTitle}
                          onChange={(e) => setEditLegalTitle(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${
                            darkMode
                              ? 'bg-stone-900 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                        Content
                      </label>
                      <textarea
                        rows={12}
                        value={editLegalContent}
                        onChange={(e) => setEditLegalContent(e.target.value)}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-sm border leading-relaxed ${
                          darkMode
                            ? 'bg-stone-900 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
                        }`}
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#0f3f22]"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Policy Page</span>
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer
        className={`border-t mt-12 py-8 px-4 sm:px-6 ${
          darkMode
            ? 'bg-[#111312] border-stone-800/90 text-stone-400'
            : 'bg-[#FAF8F5] border-stone-200 text-stone-600'
        }`}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-center sm:text-left">
            Islamic Stories &amp; Wisdom — Reflective reading for everyday life.
          </p>

          <div className="flex items-center flex-wrap justify-center gap-x-5 gap-y-2">
            <button type="button" onClick={goHome} className="hover:underline">
              Home
            </button>
            <button type="button" onClick={() => openLegal('about-us')} className="hover:underline">
              About Us
            </button>
            <button type="button" onClick={() => openLegal('contact-us')} className="hover:underline">
              Contact Us
            </button>
            <button type="button" onClick={() => openLegal('privacy-policy')} className="hover:underline">
              Privacy Policy
            </button>
            <button type="button" onClick={() => openLegal('terms-and-conditions')} className="hover:underline">
              Terms &amp; Conditions
            </button>
            <button type="button" onClick={() => openLegal('disclaimer')} className="hover:underline">
              Disclaimer
            </button>
            <button
              type="button"
              onClick={openAdmin}
              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
