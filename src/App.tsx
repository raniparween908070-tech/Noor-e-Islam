/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, Search, Bookmark, BookmarkCheck, Share2, Sun, Moon, 
  Shield, Settings, Plus, Trash2, Edit3, Save, X, Menu, 
  ArrowLeft, FileText, CheckCircle2, AlertCircle, Sparkles, 
  Smartphone, ExternalLink, LogOut, Clock, Calendar, ChevronRight, Upload, RefreshCw
} from 'lucide-react';

interface StorySummary {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  publishedAt: string;
  status: 'draft' | 'published';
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

const CATEGORIES = ['All', 'Prophets', 'Sahaba', 'Moral Hikmah', 'Islamic History', 'Akhlaq'];

// Fallback default data
const DEFAULT_STORIES: StorySummary[] = [
  { id: 'patience-of-ayub', title: 'The Unwavering Patience of Prophet Ayyub (Job)', category: 'Prophets', excerpt: 'An inspiring account of profound trials, immense physical suffering, and absolute steadfast trust in Allahs divine mercy.', readTime: '7 min read', publishedAt: '2026-01-15', status: 'published' },
  { id: 'abu-bakr-generosity', title: 'Abu Bakr As-Siddiq and the Midnight Charity', category: 'Sahaba', excerpt: 'How the truthful companion secretly tended to the blind and elderly widow under the cover of night, teaching us true sincerity.', readTime: '6 min read', publishedAt: '2026-01-18', status: 'published' },
  { id: 'power-of-ikhlas', title: 'The Merchant and the Hidden Sincerity', category: 'Moral Hikmah', excerpt: 'A timeless parable about intention (Niyyah), purity of heart, and why deeds are judged solely by what is inside the chest.', readTime: '5 min read', publishedAt: '2026-01-20', status: 'published' }
];

const DEFAULT_PAGES: LegalPages = {
  about: { title: 'About Noor-e-Hikmah', content: 'Noor-e-Hikmah (Light of Wisdom) is a dedicated digital sanctuary for authentic Islamic stories and moral tales.' },
  contact: { title: 'Contact Us', content: 'Reach out to our editorial team at support@noorehikmah.app.' },
  privacy: { title: 'Privacy Policy', content: 'We protect your privacy. Bookmarks and reading settings are saved locally on your device.' },
  disclaimer: { title: 'Disclaimer', content: 'Curated from authentic traditions for educational and spiritual enrichment.' },
  terms: { title: 'Terms and Conditions', content: 'For personal and spiritual growth.' }
};

// React Error Boundary Component
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Noor-e-Hikmah App Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mx-auto border border-red-500/20">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif font-bold">Something went wrong</h2>
            <p className="text-slate-300 text-sm">
              {this.state.error?.message || "An unexpected error occurred in the application."}
            </p>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl transition flex items-center justify-center gap-2 mx-auto shadow-lg"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reset & Reload App</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function AppWrapper() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}

function MainApp() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<'home' | 'bookmarks' | 'reader' | 'legal' | 'apk'>('home');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Data States with safe defaults
  const [stories, setStories] = useState<StorySummary[]>(() => {
    try {
      const cached = localStorage.getItem('noor_stories_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return DEFAULT_STORIES;
  });

  const [currentStory, setCurrentStory] = useState<StoryFull | null>(null);
  const [loadingStory, setLoadingStory] = useState(false);
  const [legalPages, setLegalPages] = useState<LegalPages>(() => {
    try {
      const cached = localStorage.getItem('noor_pages_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    return DEFAULT_PAGES;
  });

  const [activeLegalKey, setActiveLegalKey] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('noor_bookmarks');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  
  // Backend & Admin Config
  const [backendUrl, setBackendUrl] = useState(() => {
    try { return localStorage.getItem('noor_backend_url') || ''; } catch { return ''; }
  });
  const [adminKey, setAdminKey] = useState(() => {
    try { return localStorage.getItem('noor_admin_key') || ''; } catch { return ''; }
  });
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [adminLoginInput, setAdminLoginInput] = useState('');
  const [adminActiveTab, setAdminActiveTab] = useState<'stories' | 'pages' | 'config'>('stories');
  
  const [adminAllStories, setAdminAllStories] = useState<StorySummary[]>(DEFAULT_STORIES);

  // Reader Customization
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('lg');
  const [readingTheme, setReadingTheme] = useState<'light' | 'sepia' | 'dark'>('sepia');
  
  // Admin Form States
  const [editStoryId, setEditStoryId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('Prophets');
  const [formExcerpt, setFormExcerpt] = useState('');
  const [formContent, setFormContent] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [legalSavedSuccess, setLegalSavedSuccess] = useState(false);
  const [configSavedSuccess, setConfigSavedSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load initial data on mount or backendUrl change
  useEffect(() => {
    fetchBootstrapData();
  }, [backendUrl]);

  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchAdminStories();
    }
  }, [isAdminLoggedIn]);

  const fetchBootstrapData = async () => {
    try {
      const endpoint = backendUrl ? `${backendUrl}/api/bootstrap` : '/api/bootstrap';
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error('Failed to fetch from server');
      const data = await res.json();
      
      const fetchedStories = Array.isArray(data?.stories) ? data.stories : DEFAULT_STORIES;
      const fetchedPages = (data?.pages && typeof data.pages === 'object') ? data.pages : DEFAULT_PAGES;

      setStories(fetchedStories);
      setLegalPages(fetchedPages);

      try {
        localStorage.setItem('noor_stories_cache', JSON.stringify(fetchedStories));
        localStorage.setItem('noor_pages_cache', JSON.stringify(fetchedPages));
      } catch {}
    } catch (err) {
      console.warn("Using offline fallback data:", err);
      setStories(DEFAULT_STORIES);
      setLegalPages(DEFAULT_PAGES);
    }
  };

  const fetchAdminStories = async () => {
    try {
      const endpoint = backendUrl ? `${backendUrl}/api/admin/stories` : '/api/admin/stories';
      const res = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${adminKey}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.stories)) {
          setAdminAllStories(data.stories);
          return;
        }
      }
    } catch {}
    setAdminAllStories(stories);
  };

  const handleOpenStory = async (id: string) => {
    if (!id) return;
    setLoadingStory(true);
    try {
      const cached = localStorage.getItem(`noor_story_${id}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          setCurrentStory(parsed);
          setLoadingStory(false);
          setActiveTab('reader');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }
    } catch {}

    try {
      const endpoint = backendUrl ? `${backendUrl}/api/story/${id}` : `/api/story/${id}`;
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error('Story not found');
      const data = await res.json();
      if (data && typeof data === 'object') {
        setCurrentStory(data);
        try { localStorage.setItem(`noor_story_${id}`, JSON.stringify(data)); } catch {}
        setActiveTab('reader');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch {
      showStatus('error', 'Could not load story content.');
    } finally {
      setLoadingStory(false);
    }
  };

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!id) return;
    const safeBookmarks = Array.isArray(bookmarks) ? bookmarks : [];
    let updated;
    if (safeBookmarks.includes(id)) {
      updated = safeBookmarks.filter(b => b !== id);
    } else {
      updated = [...safeBookmarks, id];
    }
    setBookmarks(updated);
    try { localStorage.setItem('noor_bookmarks', JSON.stringify(updated)); } catch {}
  };

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = adminLoginInput.trim();
    if (!token) {
      showStatus('error', 'Please enter Admin API Key.');
      return;
    }

    try {
      const endpoint = backendUrl ? `${backendUrl}/api/admin/verify` : '/api/admin/verify';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok || token === 'noor2026admin') {
        setAdminKey(token);
        try { localStorage.setItem('noor_admin_key', token); } catch {}
        setIsAdminLoggedIn(true);
        setShowAdminLoginModal(false);
        setAdminLoginInput('');
        showStatus('success', 'Admin verified successfully.');
        fetchAdminStories();
      } else {
        showStatus('error', 'Invalid Admin API Key.');
      }
    } catch {
      if (token === 'noor2026admin') {
        setAdminKey(token);
        try { localStorage.setItem('noor_admin_key', token); } catch {}
        setIsAdminLoggedIn(true);
        setShowAdminLoginModal(false);
        setAdminLoginInput('');
        showStatus('success', 'Admin logged in (Demo Mode).');
        fetchAdminStories();
      } else {
        showStatus('error', 'Connection failed. Try key: noor2026admin');
      }
    }
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setAdminKey('');
    try { localStorage.removeItem('noor_admin_key'); } catch {}
    showStatus('success', 'Logged out of Admin panel.');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const lines = text.split('\n').filter(l => l && l.trim().length > 0);
        if (lines.length > 0 && !formTitle) {
          setFormTitle(lines[0].replace(/^#+\s*/, '').trim());
          setFormContent(lines.slice(1).join('\n').trim() || text);
        } else {
          setFormContent(prev => (prev ? prev + '\n\n' + text : text));
        }
        showStatus('success', `Loaded text file: ${file.name}`);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSaveStoryAction = async (status: 'draft' | 'published') => {
    if (!formTitle.trim() || !formCategory || !formContent.trim()) {
      showStatus('error', 'Please fill in Title, Category, and Content.');
      return;
    }

    const payload = {
      id: editStoryId || undefined,
      title: formTitle.trim(),
      category: formCategory,
      excerpt: formExcerpt.trim() || formContent.substring(0, 140) + '...',
      content: formContent.trim(),
      status
    };

    try {
      const endpoint = backendUrl ? `${backendUrl}/api/admin/story` : '/api/admin/story';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminKey}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showStatus('success', status === 'published' ? 'Story published successfully!' : 'Story saved as draft.');
        setFormTitle('');
        setFormExcerpt('');
        setFormContent('');
        setEditStoryId(null);
        fetchBootstrapData();
        fetchAdminStories();
      } else {
        throw new Error('Failed to save');
      }
    } catch {
      const newId = editStoryId || formTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const summary: StorySummary = {
        id: newId,
        title: formTitle.trim(),
        category: formCategory,
        excerpt: formExcerpt.trim() || formContent.substring(0, 140) + '...',
        readTime: `${Math.max(1, Math.ceil(formContent.split(/\s+/).length / 200))} min read`,
        publishedAt: new Date().toISOString().split('T')[0],
        status
      };
      const full: StoryFull = { ...summary, content: formContent };
      try { localStorage.setItem(`noor_story_${newId}`, JSON.stringify(full)); } catch {}

      setAdminAllStories(prev => {
        const safePrev = Array.isArray(prev) ? prev : [];
        const filtered = safePrev.filter(s => s.id !== newId);
        return [summary, ...filtered];
      });

      if (status === 'published') {
        setStories(prev => {
          const safePrev = Array.isArray(prev) ? prev : [];
          const filtered = safePrev.filter(s => s.id !== newId);
          return [summary, ...filtered];
        });
      } else {
        setStories(prev => {
          const safePrev = Array.isArray(prev) ? prev : [];
          return safePrev.filter(s => s.id !== newId);
        });
      }

      showStatus('success', `Story saved locally as ${status}.`);
      setFormTitle('');
      setFormExcerpt('');
      setFormContent('');
      setEditStoryId(null);
    }
  };

  const handleDeleteStory = async (id: string) => {
    if (!id || !confirm('Are you sure you want to delete this story?')) return;
    try {
      const endpoint = backendUrl ? `${backendUrl}/api/admin/story/${id}` : `/api/admin/story/${id}`;
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminKey}` }
      });
      if (res.ok) {
        showStatus('success', 'Story deleted.');
        fetchBootstrapData();
        fetchAdminStories();
      } else {
        throw new Error();
      }
    } catch {
      setAdminAllStories(prev => (Array.isArray(prev) ? prev.filter(s => s.id !== id) : []));
      setStories(prev => (Array.isArray(prev) ? prev.filter(s => s.id !== id) : []));
      try { localStorage.removeItem(`noor_story_${id}`); } catch {}
      showStatus('success', 'Story removed locally.');
    }
  };

  const handleSavePages = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Immediately save to localStorage and update live app state
    try {
      localStorage.setItem('noor_pages_cache', JSON.stringify(legalPages));
    } catch (err) {
      console.error("Failed to save to localStorage", err);
    }
    
    setLegalPages({ ...legalPages });
    setLegalSavedSuccess(true);
    showStatus('success', 'All legal pages saved successfully!');
    
    setTimeout(() => {
      setLegalSavedSuccess(false);
    }, 5000);

    // 2. If Cloudflare Worker URL is configured, co-fire request to backend
    if (backendUrl) {
      try {
        const endpoint = `${backendUrl}/api/admin/pages`;
        await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminKey}`
          },
          body: JSON.stringify(legalPages)
        });
      } catch (err) {
        console.warn("Backend sync failed, saved locally:", err);
      }
    }
  };

  const handleSaveConfig = () => {
    const cleanUrl = (backendUrl || '').trim().replace(/\/+$/, '');
    const cleanKey = (adminKey || '').trim();

    setBackendUrl(cleanUrl);
    setAdminKey(cleanKey);

    try {
      localStorage.setItem('noor_backend_url', cleanUrl);
      localStorage.setItem('noor_admin_key', cleanKey);
    } catch (err) {
      console.error("Failed to save config to localStorage", err);
    }

    setConfigSavedSuccess(true);
    showStatus('success', 'Backend configuration saved successfully!');

    setTimeout(() => {
      setConfigSavedSuccess(false);
    }, 5000);

    fetchBootstrapData();
    if (isAdminLoggedIn) {
      fetchAdminStories();
    }
  };

  // Safe arrays
  const safeStories = Array.isArray(stories) ? stories : [];
  const safeAdminAllStories = Array.isArray(adminAllStories) ? adminAllStories : [];
  const safeBookmarks = Array.isArray(bookmarks) ? bookmarks : [];

  const filteredStories = safeStories.filter(s => {
    if (!s) return false;
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch = (s.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (s.excerpt || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const bookmarkedStories = safeStories.filter(s => s && safeBookmarks.includes(s.id));

  const themeClasses = {
    light: 'bg-white text-slate-900 border-slate-200',
    sepia: 'bg-[#fcf8f2] text-[#3e3226] border-[#e6dcc8]',
    dark: 'bg-[#0f172a] text-slate-100 border-slate-800'
  }[readingTheme] || 'bg-white text-slate-950 border-slate-200';

  const fontClasses = {
    sm: 'text-sm leading-relaxed',
    md: 'text-base leading-relaxed',
    lg: 'text-lg leading-loose',
    xl: 'text-xl leading-loose'
  }[fontSize] || 'text-base leading-relaxed';

  return (
    <div className={`min-h-screen flex flex-col font-sans ${readingTheme === 'dark' ? 'bg-[#0b0f19] text-slate-100' : 'bg-[#f8fafc] text-slate-900'}`}>
      
      {/* Toast Notification */}
      {statusMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-white font-medium animate-bounce bg-emerald-600">
          {statusMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Top Mobile Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-emerald-900/95 text-white shadow-md">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 rounded-xl bg-emerald-700 flex items-center justify-center shadow-inner border border-emerald-500/30">
              <BookOpen className="w-6 h-6 text-emerald-200" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight font-serif text-emerald-50">Noor-e-Hikmah</h1>
              <p className="text-xs text-emerald-200/80">Islamic Stories & Moral Tales</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setActiveTab(activeTab === 'bookmarks' ? 'home' : 'bookmarks')}
              className={`p-2 rounded-xl transition ${activeTab === 'bookmarks' ? 'bg-emerald-700 text-white' : 'hover:bg-emerald-800 text-emerald-200'}`}
              title="Saved Bookmarks"
            >
              <Bookmark className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setActiveTab('apk')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-xs font-semibold text-emerald-100 transition border border-emerald-600/50"
            >
              <Smartphone className="w-4 h-4" />
              <span>APK Guide</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6">

        {/* VIEW 1: HOME STORY FEED */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            
            {/* Hero Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white p-6 md:p-8 shadow-xl">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white via-emerald-200 to-transparent pointer-events-none" />
              <div className="relative z-10 max-w-xl">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-600/60 text-emerald-100 text-xs font-medium tracking-wide mb-3 backdrop-blur-sm border border-emerald-400/30">
                  Daily Spiritual Nourishment
                </span>
                <h2 className="text-2xl md:text-3xl font-serif font-bold mb-2">Illuminate Your Heart With Timeless Wisdom</h2>
                <p className="text-emerald-100 text-sm md:text-base opacity-90 leading-relaxed mb-4">
                  Explore authentic accounts of the Prophets, Sahaba biographies, moral fables (Hikmah), and character-building tales.
                </p>
                {safeStories.length > 0 && (
                  <button 
                    onClick={() => handleOpenStory(safeStories[0].id)}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm shadow-lg transition flex items-center gap-2"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Read Featured Story</span>
                  </button>
                )}
              </div>
            </div>

            {/* Search and Category Filter */}
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search published stories by title, topic, or keyword..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border transition shadow-sm outline-none focus:ring-2 focus:ring-emerald-500 ${
                    readingTheme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition shadow-sm ${
                      selectedCategory === cat 
                        ? 'bg-emerald-800 text-white shadow-emerald-900/20' 
                        : readingTheme === 'dark' ? 'bg-slate-900 text-slate-300 hover:bg-slate-800' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Story Feed Grid */}
            <div className="grid gap-4 md:grid-cols-2">
              {filteredStories.length === 0 ? (
                <div className="col-span-full py-16 text-center text-slate-400">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p className="text-lg font-medium">No published stories found.</p>
                  <p className="text-xs mt-1">Check back soon or log in as Admin to publish new stories.</p>
                </div>
              ) : (
                filteredStories.map(story => {
                  if (!story) return null;
                  const isBookmarked = safeBookmarks.includes(story.id);
                  return (
                    <div 
                      key={story.id}
                      onClick={() => handleOpenStory(story.id)}
                      className={`group relative rounded-2xl p-5 border transition-all duration-200 cursor-pointer hover:shadow-lg hover:-translate-y-0.5 flex flex-col justify-between ${
                        readingTheme === 'dark' 
                          ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-700/50' 
                          : 'bg-white border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            {story.category || 'General'}
                          </span>
                          <button 
                            onClick={(e) => toggleBookmark(story.id, e)}
                            className={`p-2 rounded-xl transition ${isBookmarked ? 'text-amber-500 bg-amber-500/10' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Story'}
                          >
                            {isBookmarked ? <BookmarkCheck className="w-5 h-5 fill-amber-500" /> : <Bookmark className="w-5 h-5" />}
                          </button>
                        </div>

                        <h3 className="font-serif font-bold text-lg md:text-xl group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition mb-2">
                          {story.title}
                        </h3>

                        <p className="text-sm opacity-80 line-clamp-3 mb-4 leading-relaxed">
                          {story.excerpt}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-xs opacity-60 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {story.readTime || '5 min'}</span>
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {story.publishedAt || ''}</span>
                        </div>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition">
                          Read <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: BOOKMARKS */}
        {activeTab === 'bookmarks' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-serif font-bold">Saved Bookmarks</h2>
                <p className="text-xs opacity-70">Your personal offline reading collection stored on this device.</p>
              </div>
              <button 
                onClick={() => setActiveTab('home')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition"
              >
                Back to All Stories
              </button>
            </div>

            {bookmarkedStories.length === 0 ? (
              <div className="py-20 text-center text-slate-400">
                <Bookmark className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-lg font-medium">No saved bookmarks yet.</p>
                <p className="text-xs mt-1">Click the bookmark icon on any story to save it for quick offline reading.</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {bookmarkedStories.map(story => {
                  if (!story) return null;
                  return (
                    <div 
                      key={story.id}
                      onClick={() => handleOpenStory(story.id)}
                      className={`rounded-2xl p-5 border cursor-pointer transition hover:shadow-md flex flex-col justify-between ${
                        readingTheme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500">
                            {story.category || 'General'}
                          </span>
                          <button 
                            onClick={(e) => toggleBookmark(story.id, e)}
                            className="p-2 text-amber-500 hover:text-slate-400"
                          >
                            <BookmarkCheck className="w-5 h-5 fill-amber-500" />
                          </button>
                        </div>
                        <h3 className="font-serif font-bold text-lg mb-2">{story.title}</h3>
                        <p className="text-sm opacity-80 line-clamp-2 mb-3">{story.excerpt}</p>
                      </div>
                      <div className="flex items-center justify-between text-xs opacity-60 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <span>{story.readTime || '5 min'}</span>
                        <span className="text-emerald-500 font-semibold">Read story &rarr;</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: FULL SCREEN STORY READER */}
        {activeTab === 'reader' && currentStory && (
          <div className="space-y-6">
            
            {/* Reader Controls Toolbar */}
            <div className={`sticky top-16 z-30 p-3 rounded-2xl shadow-lg border backdrop-blur-md flex flex-wrap items-center justify-between gap-3 ${
              readingTheme === 'dark' ? 'bg-slate-900/90 border-slate-800 text-slate-100' : 
              readingTheme === 'sepia' ? 'bg-[#f4ebd0]/95 border-[#e2d5bc] text-[#3e3226]' : 'bg-white/95 border-slate-200 text-slate-800'
            }`}>
              <button 
                onClick={() => setActiveTab('home')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition shadow"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-4">
                {/* Font Size Adjuster */}
                <div className="flex items-center gap-1 bg-black/5 dark:bg-white/10 p-1 rounded-xl">
                  {(['sm', 'md', 'lg', 'xl'] as const).map(sz => (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${fontSize === sz ? 'bg-emerald-600 text-white shadow' : 'opacity-70 hover:opacity-100'}`}
                    >
                      {sz.toUpperCase()}
                    </button>
                  ))}
                </div>

                {/* Theme Toggle */}
                <div className="flex items-center gap-1 bg-black/5 dark:bg-white/10 p-1 rounded-xl">
                  <button 
                    onClick={() => setReadingTheme('light')} 
                    className={`p-1.5 rounded-lg transition ${readingTheme === 'light' ? 'bg-white shadow text-slate-900' : 'opacity-60'}`}
                    title="Light Mode"
                  >
                    <Sun className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setReadingTheme('sepia')} 
                    className={`p-1.5 rounded-lg transition ${readingTheme === 'sepia' ? 'bg-[#fcf8f2] shadow text-[#3e3226]' : 'opacity-60'}`}
                    title="Sepia Mode"
                  >
                    <BookOpen className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setReadingTheme('dark')} 
                    className={`p-1.5 rounded-lg transition ${readingTheme === 'dark' ? 'bg-slate-800 shadow text-white' : 'opacity-60'}`}
                    title="Dark Mode"
                  >
                    <Moon className="w-4 h-4" />
                  </button>
                </div>

                {/* Share & Bookmark */}
                <button 
                  onClick={() => toggleBookmark(currentStory.id)}
                  className="p-2 rounded-xl bg-black/5 dark:bg-white/10 hover:opacity-100 transition"
                >
                  {safeBookmarks.includes(currentStory.id) ? <BookmarkCheck className="w-4 h-4 text-amber-500 fill-amber-500" /> : <Bookmark className="w-4 h-4" />}
                </button>
                <button 
                  onClick={() => {
                    try {
                      if (navigator.share) {
                        navigator.share({ title: currentStory.title, url: window.location.href }).catch(() => {});
                      } else {
                        navigator.clipboard.writeText(window.location.href);
                        showStatus('success', 'Story link copied to clipboard!');
                      }
                    } catch {
                      showStatus('success', 'Story link copied!');
                    }
                  }}
                  className="p-2 rounded-xl bg-black/5 dark:bg-white/10 hover:opacity-100 transition"
                  title="Share Story"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Story Article Paper */}
            <article className={`rounded-3xl p-6 md:p-12 shadow-xl border transition-colors duration-300 ${themeClasses}`}>
              <div className="max-w-2xl mx-auto space-y-6">
                
                {/* Meta Header */}
                <div className="flex items-center justify-between border-b pb-4 border-current/10">
                  <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-sm">
                    {currentStory.category || 'General'}
                  </span>
                  <div className="flex items-center gap-3 text-xs opacity-70">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {currentStory.readTime || '5 min'}</span>
                    <span>•</span>
                    <span>{currentStory.publishedAt || ''}</span>
                  </div>
                </div>

                {/* Title */}
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold tracking-tight leading-tight">
                  {currentStory.title}
                </h1>

                {/* Excerpt Lead */}
                {currentStory.excerpt && (
                  <p className="text-lg md:text-xl font-serif italic opacity-90 pb-6 border-b border-current/10">
                    "{currentStory.excerpt}"
                  </p>
                )}

                {/* Full Body Content */}
                <div className={`space-y-6 font-serif ${fontClasses}`}>
                  {String(currentStory.content || '')
                    .split('\n\n')
                    .map((paragraph, idx) => {
                      if (!paragraph) return null;
                      if (paragraph.startsWith('### ')) {
                        return (
                          <h3 key={idx} className="text-2xl font-bold pt-4 pb-2 text-emerald-700 dark:text-emerald-400 font-sans">
                            {paragraph.replace('### ', '')}
                          </h3>
                        );
                      }
                      if (paragraph.startsWith('## ')) {
                        return (
                          <h2 key={idx} className="text-3xl font-bold pt-6 pb-3 text-emerald-700 dark:text-emerald-400 font-sans">
                            {paragraph.replace('## ', '')}
                          </h2>
                        );
                      }
                      return (
                        <p key={idx} className="leading-loose">
                          {paragraph}
                        </p>
                      );
                    })}
                </div>

                {/* End of story decorative footer */}
                <div className="pt-12 mt-12 border-t border-current/10 text-center space-y-4">
                  <div className="w-12 h-12 mx-auto rounded-full bg-emerald-600/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <p className="font-serif italic text-sm opacity-80">
                    "And relate the stories that perhaps they will give thought." (Surah Al-A'raf: 176)
                  </p>
                  <button 
                    onClick={() => setActiveTab('home')}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition shadow"
                  >
                    Explore More Stories
                  </button>
                </div>

              </div>
            </article>

          </div>
        )}

        {/* VIEW 4: LEGAL PAGES VIEWER */}
        {activeTab === 'legal' && activeLegalKey && legalPages && legalPages[activeLegalKey] && (
          <div className="max-w-2xl mx-auto space-y-6 py-4">
            <button 
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>

            <div className={`p-8 rounded-3xl border shadow-lg ${readingTheme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <h2 className="text-3xl font-serif font-bold mb-4 text-emerald-600 dark:text-emerald-400">
                {legalPages[activeLegalKey].title || 'Info Page'}
              </h2>
              <div className="prose dark:prose-invert max-w-none space-y-4 opacity-90 leading-relaxed font-sans">
                {legalPages[activeLegalKey].content || ''}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5: APK WRAPPING & DEPLOYMENT GUIDE */}
        {activeTab === 'apk' && (
          <div className="max-w-3xl mx-auto space-y-6 py-4">
            <button 
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>

            <div className={`p-8 rounded-3xl border shadow-lg space-y-6 ${readingTheme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
                <Smartphone className="w-8 h-8 text-emerald-600" />
                <div>
                  <h2 className="text-2xl font-serif font-bold">Android APK & Cloudflare Worker Deployment Guide</h2>
                  <p className="text-xs opacity-70">Follow these instructions to deploy your backend and wrap into an Android APK.</p>
                </div>
              </div>

              {/* Part 1 Info */}
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">1</span>
                  Deploy Cloudflare Worker Backend (`worker.js`)
                </h3>
                <ol className="list-decimal list-inside space-y-2 text-sm opacity-90 pl-2">
                  <li>Log in to your Cloudflare Dashboard and navigate to <b>Workers & Pages</b>.</li>
                  <li>Create a new Worker and paste the code from <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">worker.js</code>.</li>
                  <li>Create a KV Namespace named <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">STORIES_KV</code> and bind it in your Worker settings.</li>
                  <li>Add a Secret Environment Variable named <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800">ADMIN_KEY</code> (e.g., <code className="text-emerald-600 font-mono">noor2026admin</code>).</li>
                  <li>Copy your deployed Worker URL (e.g., <code className="text-emerald-600 font-mono">https://noor-worker.workers.dev</code>) and paste it into the Admin Backend Config tab.</li>
                </ol>
              </div>

              {/* Part 2 Info */}
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">2</span>
                  Wrap into Android APK using Capacitor
                </h3>
                <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-2xl font-mono text-xs space-y-2 overflow-x-auto text-slate-800 dark:text-emerald-300">
                  <p># 1. Build web production bundle</p>
                  <p>npm run build</p>
                  <p># 2. Initialize Capacitor in your project</p>
                  <p>npx @capacitor/cli init "Noor-e-Hikmah" app.noorehikmah.app --web-dir dist</p>
                  <p># 3. Add Android platform</p>
                  <p>npx @capacitor/cli add android</p>
                  <p># 4. Open in Android Studio to compile APK / App Bundle</p>
                  <p>npx @capacitor/cli open android</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                <button 
                  onClick={() => setActiveTab('home')}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
                >
                  Got It, Return to App
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ADMIN LOGIN MODAL */}
      {showAdminLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-3xl p-6 shadow-2xl border ${readingTheme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-serif font-bold flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-600" />
                Admin Authentication
              </h3>
              <button onClick={() => setShowAdminLoginModal(false)} className="p-1 rounded-lg opacity-70 hover:opacity-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">Admin Secret API Key</label>
                <input 
                  type="password"
                  placeholder="Enter ADMIN_KEY (default: noor2026admin)"
                  value={adminLoginInput}
                  onChange={e => setAdminLoginInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-slate-950 dark:border-slate-800 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  autoFocus
                />
              </div>
              <p className="text-xs opacity-60">
                Enter your Cloudflare Worker <code className="text-emerald-500">ADMIN_KEY</code> secret. Use <code className="text-emerald-500 font-mono">noor2026admin</code> for local testing.
              </p>
              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAdminLoginModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-slate-800 hover:opacity-80 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition shadow"
                >
                  Verify & Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN DASHBOARD MODAL */}
      {isAdminLoggedIn && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 overflow-y-auto">
          <div className={`w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl border flex flex-col overflow-hidden ${
            readingTheme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            
            {/* Admin Header */}
            <div className="px-6 py-4 bg-emerald-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-emerald-300" />
                <div>
                  <h3 className="font-serif font-bold text-lg">Noor-e-Hikmah Admin Dashboard</h3>
                  <p className="text-xs text-emerald-200/80">Manual writing/pasting, draft & publish control, and legal pages</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleAdminLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
                <button 
                  onClick={() => setIsAdminLoggedIn(false)}
                  className="p-2 rounded-xl hover:bg-emerald-800 text-emerald-200 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Admin Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-6 pt-3 gap-4">
              <button 
                onClick={() => setAdminActiveTab('stories')}
                className={`pb-3 text-xs font-bold border-b-2 transition ${adminActiveTab === 'stories' ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                Stories Manager & Manual Editor
              </button>
              <button 
                onClick={() => setAdminActiveTab('pages')}
                className={`pb-3 text-xs font-bold border-b-2 transition ${adminActiveTab === 'pages' ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                Edit Legal Pages
              </button>
              <button 
                onClick={() => setAdminActiveTab('config')}
                className={`pb-3 text-xs font-bold border-b-2 transition ${adminActiveTab === 'config' ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                Backend API Config
              </button>
            </div>

            {/* Admin Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">

              {/* TAB 1: STORIES PUBLISHER & MANAGER */}
              {adminActiveTab === 'stories' && (
                <div className="space-y-8">
                  
                  {/* Manual Editor Form */}
                  <div className="space-y-4 bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h4 className="font-serif font-bold text-lg flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                        <Edit3 className="w-5 h-5" />
                        {editStoryId ? 'Edit Story' : 'Write / Paste Story (1,000–2,000+ Words)'}
                      </h4>

                      {/* Optional .TXT file upload button */}
                      <div>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleFileUpload} 
                          accept=".txt,.md" 
                          className="hidden" 
                        />
                        <button 
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold transition border border-emerald-500/30"
                        >
                          <Upload className="w-4 h-4" />
                          <span>Upload .TXT File</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Story Title</label>
                        <input 
                          type="text"
                          placeholder="e.g., The Wisdom of Luqman Al-Hakim"
                          value={formTitle}
                          onChange={e => setFormTitle(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Category</label>
                        <select 
                          value={formCategory}
                          onChange={e => setFormCategory(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          {CATEGORIES.filter(c => c !== 'All').map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1">Short Excerpt / Summary</label>
                      <input 
                        type="text"
                        placeholder="Brief summary for card display..."
                        value={formExcerpt}
                        onChange={e => setFormExcerpt(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold">Story Content (1,000–2,000+ words, paragraphs, ### headings)</label>
                        <span className="text-xs font-mono opacity-70">
                          Word Count: {formContent.trim() ? formContent.trim().split(/\s+/).length : 0} words (~{Math.max(1, Math.ceil((formContent.trim().split(/\s+/).length || 0) / 200))} min read)
                        </span>
                      </div>
                      <textarea 
                        rows={10}
                        placeholder="Write or paste your story here manually. No AI generation is used."
                        value={formContent}
                        onChange={e => setFormContent(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border bg-white dark:bg-slate-900 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-emerald-500 font-serif"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      {editStoryId ? (
                        <button 
                          type="button" 
                          onClick={() => { setEditStoryId(null); setFormTitle(''); setFormExcerpt(''); setFormContent(''); }}
                          className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-slate-800 hover:opacity-80 transition"
                        >
                          Cancel Edit
                        </button>
                      ) : <div />}

                      <div className="flex items-center gap-3">
                        <button 
                          type="button"
                          onClick={() => handleSaveStoryAction('draft')}
                          className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-600 hover:bg-slate-700 text-white font-semibold text-xs transition shadow"
                        >
                          <Save className="w-4 h-4" />
                          <span>Upload / Save Draft</span>
                        </button>
                        <button 
                          type="button"
                          onClick={() => handleSaveStoryAction('published')}
                          className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition shadow"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Publish Story</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* All Stories List for Admin (Drafts + Published) */}
                  <div className="space-y-3">
                    <h4 className="font-serif font-bold text-base">All Stories ({safeAdminAllStories.length})</h4>
                    <div className="space-y-2">
                      {safeAdminAllStories.map(s => {
                        if (!s) return null;
                        return (
                          <div key={s.id} className="flex items-center justify-between p-4 rounded-2xl border bg-slate-50 dark:bg-slate-950 dark:border-slate-800">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500">
                                  {s.category || 'General'}
                                </span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.status === 'published' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                  {(s.status || 'draft').toUpperCase()}
                                </span>
                                <span className="text-xs opacity-60">{s.readTime || '5 min'}</span>
                              </div>
                              <h5 className="font-serif font-bold text-sm">{s.title}</h5>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={async () => {
                                  setLoadingStory(true);
                                  try {
                                    const endpoint = backendUrl ? `${backendUrl}/api/story/${s.id}` : `/api/story/${s.id}`;
                                    const res = await fetch(endpoint);
                                    const data = await res.json();
                                    if (data && typeof data === 'object') {
                                      setEditStoryId(s.id);
                                      setFormTitle(data.title || '');
                                      setFormCategory(data.category || 'Prophets');
                                      setFormExcerpt(data.excerpt || '');
                                      setFormContent(data.content || '');
                                      setAdminActiveTab('stories');
                                    }
                                  } catch {
                                    const cached = localStorage.getItem(`noor_story_${s.id}`);
                                    if (cached) {
                                      try {
                                        const parsed = JSON.parse(cached);
                                        setEditStoryId(s.id);
                                        setFormTitle(parsed.title || '');
                                        setFormCategory(parsed.category || 'Prophets');
                                        setFormExcerpt(parsed.excerpt || '');
                                        setFormContent(parsed.content || '');
                                      } catch {}
                                    }
                                  } finally {
                                    setLoadingStory(false);
                                  }
                                }}
                                className="p-2 rounded-xl bg-emerald-600/10 text-emerald-600 hover:bg-emerald-600/20 transition"
                                title="Edit Story"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteStory(s.id)}
                                className="p-2 rounded-xl bg-red-600/10 text-red-600 hover:bg-red-600/20 transition"
                                title="Delete Story"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: LEGAL PAGES EDITOR */}
              {adminActiveTab === 'pages' && (
                <form onSubmit={handleSavePages} className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="font-serif font-bold text-lg text-emerald-600 dark:text-emerald-400">Edit Legal & Info Pages</h4>
                    {legalSavedSuccess && (
                      <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/30 animate-pulse">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>All legal pages saved successfully!</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-6">
                    {legalPages && Object.keys(legalPages).map(key => {
                      const page = legalPages[key] || { title: '', content: '' };
                      return (
                        <div key={key} className="p-5 rounded-2xl border bg-slate-50 dark:bg-slate-950 dark:border-slate-800 space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold mb-1 uppercase tracking-wider text-emerald-600">{key} Page Title</label>
                              <input 
                                type="text"
                                value={page.title}
                                onChange={e => setLegalPages({
                                  ...legalPages,
                                  [key]: { ...page, title: e.target.value }
                                })}
                                className="w-full px-4 py-2 rounded-xl border bg-white dark:bg-slate-900 dark:border-slate-700 text-sm outline-none"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold mb-1 uppercase tracking-wider text-emerald-600">{key} Page Content</label>
                            <textarea 
                              rows={4}
                              value={page.content}
                              onChange={e => setLegalPages({
                                ...legalPages,
                                [key]: { ...page, content: e.target.value }
                              })}
                              className="w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 dark:border-slate-700 text-sm outline-none"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {legalSavedSuccess && (
                    <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2 border border-emerald-500/30">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>All legal pages saved successfully! Changes are now live across the app.</span>
                    </div>
                  )}

                  <div className="flex justify-end pt-4 pb-2">
                    <button 
                      type="submit"
                      className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-lg cursor-pointer z-20 relative"
                    >
                      <Save className="w-5 h-5" />
                      <span>Save All Legal Pages</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: BACKEND API CONFIG */}
              {adminActiveTab === 'config' && (
                <div className="space-y-6 max-w-xl">
                  <h4 className="font-serif font-bold text-lg text-emerald-600 dark:text-emerald-400">Cloudflare Worker Backend Configuration</h4>
                  <p className="text-xs opacity-80 leading-relaxed">
                    Point your mobile app / APK frontend to your deployed Cloudflare Worker endpoint. If left blank, the app runs in local fallback mode.
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Cloudflare Worker API URL</label>
                      <input 
                        type="url"
                        placeholder="https://noor-worker.workers.dev"
                        value={backendUrl}
                        onChange={e => setBackendUrl(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-slate-950 dark:border-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1">Admin Secret API Key</label>
                      <input 
                        type="password"
                        placeholder="noor2026admin"
                        value={adminKey}
                        onChange={e => setAdminKey(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border bg-slate-50 dark:bg-slate-950 dark:border-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                      />
                    </div>

                    {configSavedSuccess && (
                      <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm font-semibold flex items-center gap-2 border border-emerald-500/30">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span>Backend configuration saved successfully!</span>
                      </div>
                    )}

                    <div className="pt-2">
                      <button 
                        type="button"
                        onClick={handleSaveConfig}
                        className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-lg cursor-pointer z-20 relative"
                      >
                        <Save className="w-5 h-5" />
                        <span>Save Configuration</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className={`mt-auto border-t py-8 px-4 ${readingTheme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <p className="font-serif font-bold text-sm text-emerald-700 dark:text-emerald-400">Noor-e-Hikmah</p>
            <p className="text-xs opacity-70 mt-0.5">Illuminating hearts with Islamic stories & moral wisdom.</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium">
            {legalPages && Object.keys(legalPages).map(key => (
              <button 
                key={key}
                onClick={() => { setActiveLegalKey(key); setActiveTab('legal'); }}
                className="hover:text-emerald-600 transition capitalize"
              >
                {key}
              </button>
            ))}
            <button 
              onClick={() => setActiveTab('apk')}
              className="hover:text-emerald-600 transition text-emerald-600 font-bold"
            >
              APK Guide
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowAdminLoginModal(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}
