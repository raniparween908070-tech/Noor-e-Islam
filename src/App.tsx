/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen, Search, Bookmark, BookmarkCheck, Share2, Sun, Moon,
  Shield, Edit3, Save, X, ArrowLeft, CheckCircle2, AlertCircle,
  Smartphone, LogOut, Clock, Calendar, ChevronRight, Upload, RefreshCw, HelpCircle, ImagePlus
} from 'lucide-react';
import sawalDataJson from '../public/islamic-sawal-jawab-1.json';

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

interface SawalJawabItem {
  id: number;
  category: string;
  reference: string;
  question: string;
  answer: string;
  samajh_urdu?: string;
}

interface LegalPages {
  [key: string]: {
    title: string;
    content: string;
  };
}

const CATEGORIES = ['All', 'Prophets', 'Sahaba', 'Moral Hikmah', 'Islamic History', 'Akhlaq'];

const DEFAULT_STORIES: StorySummary[] = [];

const DEFAULT_STORIES_FULL: Record<string, StoryFull> = {};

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
      default: return 'bg-emerald-950/70 text-emerald-300 border-emerald-800/50';
    }
  }
  switch (category) {
    case 'Prophets': return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Sahaba': return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Moral Hikmah': return 'bg-teal-50 text-teal-800 border-teal-200';
    case 'Islamic History': return 'bg-stone-100 text-stone-700 border-stone-200';
    case 'Akhlaq': return 'bg-lime-50 text-lime-800 border-lime-200';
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

  const [view, setView] = useState<'home' | 'story' | 'legal' | 'admin' | 'sawal'>('home');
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

  // Sawal Jawab State
  const [sawalList, setSawalList] = useState<SawalJawabItem[]>([]);
  const [loadingSawal, setLoadingSawal] = useState<boolean>(false);
  const [sawalError, setSawalError] = useState<string>('');
  const [sawalSearch, setSawalSearch] = useState<string>('');
  const [expandedSawalIds, setExpandedSawalIds] = useState<number[]>([1]);

  // Admin State
  const [adminToken, setAdminToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem('islamic_admin_token') || '';
    } catch {
      return '';
    }
  });
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [adminTab, setAdminTab] = useState<'create' | 'manage' | 'legal'>('create');
  const [adminStories, setAdminStories] = useState<StoryFull[]>([]);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);

  // Story Form State
  const [titleInput, setTitleInput] = useState<string>('');
  const [categoryInput, setCategoryInput] = useState<string>('Prophets');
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

  const loadSawalJawabData = () => {
    setLoadingSawal(true);
    setSawalError('');
    try {
      const rawData = Array.isArray(sawalDataJson) ? sawalDataJson : [];
      const normalized: SawalJawabItem[] = rawData
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item, idx) => ({
          id: typeof item.id === 'number' ? item.id : idx + 1,
          category: typeof item.category === 'string' && item.category.trim() ? item.category : 'Hadith & Quran',
          reference: typeof item.reference === 'string' ? item.reference : '',
          question: typeof item.question === 'string' ? item.question : '',
          answer: typeof item.answer === 'string' ? item.answer : '',
          samajh_urdu: typeof item.samajh_urdu === 'string' ? item.samajh_urdu : ''
        }))
        .filter((item) => item.question.trim().length > 0 && item.answer.trim().length > 0);

      if (normalized.length === 0) {
        throw new Error('JSON data khali hai ya format sahi nahi hai.');
      }

      setSawalList(normalized);
      if (normalized.length > 0) {
        setExpandedSawalIds([normalized[0].id]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sawal Jawab data load nahi ho saka.';
      setSawalError(msg);
      setSawalList([]);
    } finally {
      setLoadingSawal(false);
    }
  };

  const toggleSawalExpand = (id: number) => {
    setExpandedSawalIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    fetchStories();
    fetchLegalPages();
    loadSawalJawabData();
  }, []);

  useEffect(() => {
    if (view === 'sawal' && sawalList.length === 0 && !loadingSawal) {
      loadSawalJawabData();
    }
  }, [view]);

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
    setTitleInput('');
    setCategoryInput('Prophets');
    setImageUrlInput('');
    setExcerptInput('');
    setContentInput('');
    setStatusInput('published');
  };

  const startEditingStory = (story: StoryFull) => {
    setEditingStoryId(story.id);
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
      showToast('success', 'Story image attach ho gayi');
    } catch {
      showToast('error', 'Image attach karne mein dikkat aayi');
    }
  };

  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !contentInput.trim()) {
      showToast('error', 'Title and story content are required');
      return;
    }

    const words = contentInput.trim().split(/\s+/).filter(Boolean).length;
    const computedReadTime = `${Math.max(1, Math.ceil(words / 180))} min read`;
    const computedExcerpt =
      excerptInput.trim() ||
      contentInput.trim().slice(0, 160).replace(/\s+\S*$/, '') + '...';

    const payload = {
      title: titleInput.trim(),
      category: categoryInput,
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
      showToast('success', editingStoryId ? 'Story updated' : 'Story published');
      resetStoryForm();
      fetchStories();
      fetchAdminStories(adminToken);
    } catch {
      const currentList = loadLocalFallbackStories();
      let updatedList: StoryFull[];

      if (editingStoryId) {
        updatedList = currentList.map((item) =>
          item.id === editingStoryId ? { ...item, ...payload, wordCount: words } : item
        );
      } else {
        const slugId =
          titleInput
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') +
          '-' +
          Date.now().toString().slice(-4);
        const newStory: StoryFull = {
          id: slugId,
          ...payload,
          wordCount: words
        };
        updatedList = [newStory, ...currentList];
      }

      const saved = saveLocalFallbackStories(updatedList);
      if (!saved) return;
      setAdminStories(updatedList);
      const publishedSummaries = updatedList
        .filter((s) => s.status === 'published')
        .map(({ content, wordCount, ...summary }) => summary);
      setStories(publishedSummaries);
      showToast('success', editingStoryId ? 'Story updated locally' : 'Story saved locally');
      resetStoryForm();
    }
  };

  const handleSaveLegalPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editLegalTitle.trim() || !editLegalContent.trim()) {
      showToast('error', 'Page title and content are required');
      return;
    }

    const updatedPage = {
      title: editLegalTitle.trim(),
      content: editLegalContent.trim()
    };

    try {
      const res = await fetch(`/api/admin/legal/${encodeURIComponent(editLegalSlug)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify(updatedPage)
      });
      if (!res.ok) throw new Error('Failed to update legal page');
      setLegalPages((prev) => ({ ...prev, [editLegalSlug]: updatedPage }));
      showToast('success', `${updatedPage.title} updated`);
    } catch {
      const nextPages = { ...legalPages, [editLegalSlug]: updatedPage };
      setLegalPages(nextPages);
      saveLocalFallbackLegal(nextPages);
      showToast('success', `${updatedPage.title} saved locally`);
    }
  };

  const filteredStories = stories.filter((story) => {
    const matchesCategory = selectedCategory === 'All' || story.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      story.title.toLowerCase().includes(q) ||
      story.excerpt.toLowerCase().includes(q) ||
      story.category.toLowerCase().includes(q);
    const matchesBookmark = !showBookmarksOnly || bookmarks.includes(story.id);
    return matchesCategory && matchesSearch && matchesBookmark;
  });

  const filteredSawalList = sawalList.filter((item) => {
    const q = sawalSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(item.id).includes(q) ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.reference.toLowerCase().includes(q) ||
      (item.samajh_urdu && item.samajh_urdu.toLowerCase().includes(q))
    );
  });

  const wordCountPreview = contentInput.trim()
    ? contentInput.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        darkMode
          ? 'bg-stone-950 text-stone-100'
          : 'bg-[#FAF8F5] text-stone-900'
      }`}
    >
      {/* Top Navigation Bar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          darkMode
            ? 'bg-stone-950/90 border-stone-800'
            : 'bg-[#FAF8F5]/90 border-stone-200/80'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleBrandSecretTap}
              title="Islamic Stories"
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-serif font-bold text-base tracking-tight shadow-sm transition-transform active:scale-95 ${
                darkMode
                  ? 'bg-emerald-900/80 text-emerald-200 border border-emerald-700/60'
                  : 'bg-emerald-800 text-amber-50'
              }`}
            >
              IS
            </button>

            <button
              type="button"
              onClick={() => {
                setView('home');
                setShowBookmarksOnly(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-left group"
            >
              <div className="font-serif font-bold text-lg sm:text-xl leading-tight tracking-tight group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                Islamic Stories
              </div>
              <div
                className={`text-[11px] font-medium ${
                  darkMode ? 'text-stone-400' : 'text-stone-500'
                }`}
              >
                Heritage, Hikmah &amp; Reflections
              </div>
            </button>
          </div>

          <nav className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setView('home');
                setShowBookmarksOnly(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                view === 'home' && !showBookmarksOnly
                  ? darkMode
                    ? 'bg-emerald-900/60 text-emerald-200'
                    : 'bg-emerald-100/80 text-emerald-900'
                  : darkMode
                  ? 'text-stone-300 hover:bg-stone-800'
                  : 'text-stone-600 hover:bg-stone-200/60'
              }`}
            >
              Stories
            </button>

            <button
              type="button"
              onClick={() => {
                setView('sawal');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                view === 'sawal'
                  ? darkMode
                    ? 'bg-emerald-900/60 text-emerald-200'
                    : 'bg-emerald-100/80 text-emerald-900'
                  : darkMode
                  ? 'text-stone-300 hover:bg-stone-800'
                  : 'text-stone-600 hover:bg-stone-200/60'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Islamic important questions answers</span>
              {sawalList.length > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                    darkMode
                      ? 'bg-emerald-800/70 text-emerald-200'
                      : 'bg-emerald-800 text-amber-50'
                  }`}
                >
                  {sawalList.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setView('home');
                setShowBookmarksOnly((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                showBookmarksOnly
                  ? darkMode
                    ? 'bg-amber-900/50 text-amber-200'
                    : 'bg-amber-100 text-amber-900'
                  : darkMode
                  ? 'text-stone-300 hover:bg-stone-800'
                  : 'text-stone-600 hover:bg-stone-200/60'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Saved</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                  darkMode ? 'bg-stone-800 text-stone-300' : 'bg-stone-200 text-stone-700'
                }`}
              >
                {bookmarks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle reading theme"
              className={`p-2 rounded-lg border transition-colors ${
                darkMode
                  ? 'border-stone-800 bg-stone-900 text-amber-300 hover:bg-stone-800'
                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </nav>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
              toast.type === 'success'
                ? darkMode
                  ? 'bg-emerald-950 border-emerald-800 text-emerald-200'
                  : 'bg-emerald-900 border-emerald-800 text-amber-50'
                : darkMode
                ? 'bg-red-950 border-red-800 text-red-200'
                : 'bg-red-50 border-red-200 text-red-800'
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

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {view === 'home' && (
          <div>
            {/* Editorial Hero Section */}
            <section
              className={`rounded-2xl border p-6 sm:p-10 mb-8 ${
                darkMode
                  ? 'bg-gradient-to-br from-stone-900 via-stone-900 to-emerald-950/40 border-stone-800'
                  : 'bg-gradient-to-br from-white via-[#FCFBF8] to-emerald-50/50 border-stone-200/90 shadow-sm'
              }`}
            >
              <div className="max-w-2xl">
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-4 border ${
                    darkMode
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Long-Form Narrative Archive</span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.15] mb-4">
                  Timeless Stories of Faith, Character &amp; Wisdom
                </h1>

                <p
                  className={`text-base sm:text-lg leading-relaxed mb-6 ${
                    darkMode ? 'text-stone-300' : 'text-stone-600'
                  }`}
                >
                  Read thoughtful stories drawn from prophetic journeys, noble companions, moral
                  reflections, and Islamic history—crafted for calm, focused reading.
                </p>

                {/* Search Input */}
                <div className="relative max-w-xl">
                  <Search
                    className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                      darkMode ? 'text-stone-400' : 'text-stone-400'
                    }`}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search stories by title, theme, or topic..."
                    className={`w-full pl-10 pr-10 py-3 rounded-xl border text-sm outline-none transition-colors ${
                      darkMode
                        ? 'bg-stone-950/80 border-stone-700 text-stone-100 placeholder-stone-500 focus:border-emerald-500'
                        : 'bg-white border-stone-300 text-stone-900 placeholder-stone-400 focus:border-emerald-700'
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

            {/* Category Filter Pills */}
            <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors ${
                        active
                          ? darkMode
                            ? 'bg-emerald-700 text-white border-emerald-600'
                            : 'bg-emerald-800 text-amber-50 border-emerald-800'
                          : darkMode
                          ? 'bg-stone-900 text-stone-300 border-stone-800 hover:border-stone-700'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div
                className={`text-xs font-medium ${
                  darkMode ? 'text-stone-400' : 'text-stone-500'
                }`}
              >
                {filteredStories.length} {filteredStories.length === 1 ? 'story' : 'stories'}
                {showBookmarksOnly ? ' saved' : ''}
              </div>
            </div>

            {/* Stories Grid */}
            {loadingStories ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className={`h-64 rounded-2xl border p-6 animate-pulse ${
                      darkMode ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200'
                    }`}
                  />
                ))}
              </div>
            ) : filteredStories.length === 0 ? (
              <div
                className={`rounded-2xl border p-12 text-center ${
                  darkMode ? 'bg-stone-900/50 border-stone-800' : 'bg-white border-stone-200'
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
                      : 'bg-emerald-800 text-amber-50 hover:bg-emerald-900'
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
                      className={`group cursor-pointer rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                        darkMode
                          ? 'bg-stone-900/80 border-stone-800 hover:border-emerald-700/70'
                          : 'bg-white border-stone-200/90 hover:border-emerald-700/40 shadow-sm hover:shadow-md'
                      }`}
                    >
                      <div>
                        {story.imageUrl && (
                          <div className="w-full h-44 overflow-hidden border-b border-stone-200/70 dark:border-stone-800">
                            <img
                              src={story.imageUrl}
                              alt={story.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}

                        <div className="p-6 pb-0">
                          <div className="flex items-start justify-between gap-3 mb-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-11 h-11 rounded-xl flex items-center justify-center font-serif font-bold text-sm shrink-0 ${
                                  darkMode
                                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                                    : 'bg-emerald-50 text-emerald-900 border border-emerald-200/80'
                                }`}
                              >
                                {getInitials(story.title)}
                              </div>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryBadgeClasses(
                                  story.category,
                                  darkMode
                                )}`}
                              >
                                {story.category}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => toggleBookmark(story.id, e)}
                              aria-label={isBookmarked ? 'Remove bookmark' : 'Save bookmark'}
                              className={`p-2 rounded-lg transition-colors ${
                                isBookmarked
                                  ? 'text-amber-500 bg-amber-500/10'
                                  : darkMode
                                  ? 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
                                  : 'text-stone-400 hover:text-stone-700 hover:bg-stone-100'
                              }`}
                            >
                              {isBookmarked ? (
                                <BookmarkCheck className="w-4 h-4" />
                              ) : (
                                <Bookmark className="w-4 h-4" />
                              )}
                            </button>
                          </div>

                          <h2 className="font-serif text-xl font-bold leading-snug mb-2.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                            {story.title}
                          </h2>

                          <p
                            className={`text-sm leading-relaxed line-clamp-3 mb-5 ${
                              darkMode ? 'text-stone-300' : 'text-stone-600'
                            }`}
                          >
                            {story.excerpt}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`mx-6 py-4 border-t flex items-center justify-between text-xs ${
                          darkMode
                            ? 'border-stone-800 text-stone-400'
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

                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          Read <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Sawal Jawab View (1 to 250 Hadith & Quran Q&A) */}
        {view === 'sawal' && (
          <section className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
              <button
                type="button"
                onClick={() => setView('home')}
                className={`inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
                  darkMode
                    ? 'text-stone-300 hover:bg-stone-800'
                    : 'text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Stories</span>
              </button>

              <button
                type="button"
                onClick={loadSawalJawabData}
                className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium px-3.5 py-1.5 rounded-lg border transition-colors ${
                  darkMode
                    ? 'border-stone-800 bg-stone-900 text-stone-200 hover:bg-stone-800'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingSawal ? 'animate-spin' : ''}`} />
                <span>Reload Q&amp;A</span>
              </button>
            </div>

            <div
              className={`rounded-2xl border p-6 sm:p-8 mb-6 ${
                darkMode
                  ? 'bg-stone-900 border-stone-800'
                  : 'bg-white border-stone-200/90 shadow-sm'
              }`}
            >
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 border ${
                  darkMode
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Hadith &amp; Quran Q&amp;A ({sawalList.length} Items)</span>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
                Sawal Jawab — Hadith aur Quran ki Roshni Mein
              </h1>
              <p
                className={`text-sm sm:text-base mb-5 ${
                  darkMode ? 'text-stone-300' : 'text-stone-600'
                }`}
              >
                ID 1 se {sawalList.length || 250} tak ke sawaal, hawale (Bukhari, Muslim aur
                Quran), tafseeli jawab aur Urdu samajh yahan padhein.
              </p>

              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={sawalSearch}
                  onChange={(e) => setSawalSearch(e.target.value)}
                  placeholder="ID, sawaal, jawab, Surah/Hadith hawala ya Urdu samajh khojein..."
                  className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm outline-none ${
                    darkMode
                      ? 'bg-stone-950 border-stone-700 text-stone-100 placeholder-stone-500 focus:border-emerald-500'
                      : 'bg-[#FAF8F5] border-stone-300 text-stone-900 placeholder-stone-400 focus:border-emerald-700'
                  }`}
                />
                {sawalSearch && (
                  <button
                    type="button"
                    onClick={() => setSawalSearch('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {loadingSawal ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className={`h-28 rounded-2xl border p-6 animate-pulse ${
                      darkMode ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200'
                    }`}
                  />
                ))}
              </div>
            ) : sawalError ? (
              <div
                className={`rounded-2xl border p-8 text-center ${
                  darkMode
                    ? 'bg-red-950/30 border-red-900/60 text-red-200'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <AlertCircle className="w-6 h-6 mx-auto mb-2" />
                <p className="font-semibold mb-1">Data Load Error</p>
                <p className="text-sm mb-4">{sawalError}</p>
                <button
                  type="button"
                  onClick={loadSawalJawabData}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-emerald-800 text-white hover:bg-emerald-900"
                >
                  Dobara Koshish Karein
                </button>
              </div>
            ) : filteredSawalList.length === 0 ? (
              <div
                className={`rounded-2xl border p-10 text-center ${
                  darkMode ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
                }`}
              >
                <p className="font-serif text-lg font-semibold mb-1">Koi sawaal nahi mila</p>
                <p className={`text-sm ${darkMode ? 'text-stone-400' : 'text-stone-500'}`}>
                  Kripya koi aur shabd ya ID search karein.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredSawalList.map((item) => {
                  const isOpen = expandedSawalIds.includes(item.id);
                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl border transition-colors ${
                        darkMode
                          ? 'bg-stone-900/85 border-stone-800'
                          : 'bg-white border-stone-200/90 shadow-sm'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSawalExpand(item.id)}
                        className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                darkMode
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/70'
                                  : 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                              }`}
                            >
                              #{item.id}
                            </span>
                            <span
                              className={`text-xs font-medium ${
                                darkMode ? 'text-amber-300/90' : 'text-emerald-800'
                              }`}
                            >
                              {item.reference}
                            </span>
                          </div>
                          <h2 className="font-serif text-base sm:text-lg font-bold leading-snug">
                            {item.question}
                          </h2>
                        </div>
                        <ChevronRight
                          className={`w-5 h-5 shrink-0 mt-1 transition-transform ${
                            isOpen ? 'rotate-90 text-emerald-600' : 'text-stone-400'
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div
                          className={`px-5 sm:px-6 pb-6 pt-3 border-t space-y-4 ${
                            darkMode ? 'border-stone-800' : 'border-stone-100'
                          }`}
                        >
                          <div>
                            <div
                              className={`text-xs font-semibold uppercase tracking-wider mb-1.5 ${
                                darkMode ? 'text-stone-400' : 'text-stone-500'
                              }`}
                            >
                              Jawab
                            </div>
                            <p
                              className={`text-sm sm:text-base leading-relaxed ${
                                darkMode ? 'text-stone-200' : 'text-stone-700'
                              }`}
                            >
                              {item.answer}
                            </p>
                          </div>

                          {item.samajh_urdu && (
                            <div
                              dir="rtl"
                              className={`p-4 rounded-xl border text-right ${
                                darkMode
                                  ? 'bg-stone-950/70 border-stone-800 text-stone-200'
                                  : 'bg-[#FAF8F5] border-stone-200/80 text-stone-800'
                              }`}
                            >
                              <div
                                className={`text-xs font-semibold mb-1 ${
                                  darkMode ? 'text-emerald-400' : 'text-emerald-800'
                                }`}
                              >
                                سمجھ (خلاصہ)
                              </div>
                              <p className="text-sm sm:text-base leading-loose">
                                {item.samajh_urdu}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Story Reader View */}
        {view === 'story' && (
          <article className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-6">
              <button
                type="button"
                onClick={() => setView('home')}
                className={`inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
                  darkMode
                    ? 'text-stone-300 hover:bg-stone-800'
                    : 'text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Stories</span>
              </button>

              {currentStory && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(currentStory.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors ${
                      bookmarks.includes(currentStory.id)
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-500'
                        : darkMode
                        ? 'border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
                        : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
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
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors ${
                      darkMode
                        ? 'border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
                        : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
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
                className={`rounded-2xl border p-8 sm:p-12 space-y-4 animate-pulse ${
                  darkMode ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
                }`}
              >
                <div className="h-6 w-32 rounded bg-stone-300/40" />
                <div className="h-10 w-3/4 rounded bg-stone-300/40" />
                <div className="h-4 w-full rounded bg-stone-300/30" />
                <div className="h-4 w-5/6 rounded bg-stone-300/30" />
              </div>
            ) : !currentStory ? (
              <div
                className={`rounded-2xl border p-10 text-center ${
                  darkMode ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'
                }`}
              >
                <p className="font-serif text-xl font-bold mb-2">Story unavailable</p>
                <p className={`text-sm mb-5 ${darkMode ? 'text-stone-400' : 'text-stone-500'}`}>
                  The requested story could not be loaded.
                </p>
                <button
                  type="button"
                  onClick={() => setView('home')}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-emerald-800 text-amber-50"
                >
                  Return Home
                </button>
              </div>
            ) : (
              <div
                className={`rounded-2xl border overflow-hidden ${
                  darkMode
                    ? 'bg-stone-900/90 border-stone-800'
                    : 'bg-white border-stone-200/90 shadow-sm'
                }`}
              >
                {currentStory.imageUrl && (
                  <div className="w-full max-h-[420px] overflow-hidden border-b border-stone-200/80 dark:border-stone-800">
                    <img
                      src={currentStory.imageUrl}
                      alt={currentStory.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 sm:p-10 lg:p-12">
                  <div className="flex items-center flex-wrap gap-3 mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryBadgeClasses(
                        currentStory.category,
                        darkMode
                      )}`}
                    >
                      {currentStory.category}
                    </span>
                    <span
                      className={`text-xs flex items-center gap-1 ${
                        darkMode ? 'text-stone-400' : 'text-stone-500'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {currentStory.readTime}
                    </span>
                    <span
                      className={`text-xs flex items-center gap-1 ${
                        darkMode ? 'text-stone-400' : 'text-stone-500'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      {currentStory.publishedAt}
                    </span>
                  </div>

                  <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight mb-5">
                    {currentStory.title}
                  </h1>

                  <p
                    className={`text-base sm:text-lg italic leading-relaxed pb-6 mb-7 border-b ${
                      darkMode
                        ? 'text-stone-300 border-stone-800'
                        : 'text-stone-600 border-stone-200'
                    }`}
                  >
                    {currentStory.excerpt}
                  </p>

                  <div className="space-y-5">
                    {currentStory.content.split(/\n\s*\n/).map((para, index) => (
                      <p
                        key={index}
                        className={`text-[17px] sm:text-[18px] leading-[1.85] ${
                          darkMode ? 'text-stone-200' : 'text-stone-800'
                        }`}
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </article>
        )}

        {/* Legal / Policy Page View */}
        {view === 'legal' && (
          <section className="max-w-3xl mx-auto">
            <button
              type="button"
              onClick={() => setView('home')}
              className={`inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg mb-6 transition-colors ${
                darkMode
                  ? 'text-stone-300 hover:bg-stone-800'
                  : 'text-stone-600 hover:bg-stone-200/70'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Stories</span>
            </button>

            <div
              className={`rounded-2xl border p-6 sm:p-10 ${
                darkMode
                  ? 'bg-stone-900 border-stone-800'
                  : 'bg-white border-stone-200/90 shadow-sm'
              }`}
            >
              <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-6 pb-4 border-b border-stone-200 dark:border-stone-800">
                {(legalPages[currentLegalSlug] || DEFAULT_LEGAL_PAGES[currentLegalSlug])?.title}
              </h1>

              <div className="space-y-4">
                {(
                  legalPages[currentLegalSlug] ||
                  DEFAULT_LEGAL_PAGES[currentLegalSlug] || { content: '' }
                ).content
                  .split(/\n\s*\n/)
                  .map((block, idx) => (
                    <p
                      key={idx}
                      className={`text-base leading-relaxed whitespace-pre-line ${
                        darkMode ? 'text-stone-300' : 'text-stone-700'
                      }`}
                    >
                      {block}
                    </p>
                  ))}
              </div>
            </div>
          </section>
        )}

        {/* Hidden Admin Dashboard View */}
        {view === 'admin' && (
          <section className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-6">
              <button
                type="button"
                onClick={() => setView('home')}
                className={`inline-flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
                  darkMode
                    ? 'text-stone-300 hover:bg-stone-800'
                    : 'text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Exit to Reader</span>
              </button>

              {adminToken && (
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Lock Admin</span>
                </button>
              )}
            </div>

            {!adminToken ? (
              <div
                className={`max-w-md mx-auto rounded-2xl border p-7 sm:p-8 ${
                  darkMode ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-sm'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-900 text-amber-50 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6" />
                </div>
                <h1 className="font-serif text-2xl font-bold mb-1.5">Admin Access</h1>
                <p className={`text-sm mb-6 ${darkMode ? 'text-stone-400' : 'text-stone-600'}`}>
                  Enter your administrator password to publish 2,000-word stories with images or edit policy pages.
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
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                        darkMode
                          ? 'bg-stone-950 border-stone-700 text-stone-100 focus:border-emerald-500'
                          : 'bg-[#FAF8F5] border-stone-300 text-stone-900 focus:border-emerald-700'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl text-sm font-semibold bg-emerald-800 text-amber-50 hover:bg-emerald-900 transition-colors"
                  >
                    Unlock Dashboard
                  </button>
                </form>
              </div>
            ) : (
              <div
                className={`rounded-2xl border p-6 sm:p-8 ${
                  darkMode ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200 shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between flex-wrap gap-4 pb-6 mb-6 border-b border-stone-200 dark:border-stone-800">
                  <div>
                    <h1 className="font-serif text-2xl font-bold">Editorial Studio</h1>
                    <p className={`text-xs mt-0.5 ${darkMode ? 'text-stone-400' : 'text-stone-500'}`}>
                      Publish up to 2,000-word stories with images and edit policy pages
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        resetStoryForm();
                        setAdminTab('create');
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium ${
                        adminTab === 'create'
                          ? 'bg-emerald-800 text-amber-50'
                          : darkMode
                          ? 'bg-stone-800 text-stone-300'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {editingStoryId ? 'Edit Story' : 'New Story'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAdminTab('manage');
                        fetchAdminStories(adminToken);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium ${
                        adminTab === 'manage'
                          ? 'bg-emerald-800 text-amber-50'
                          : darkMode
                          ? 'bg-stone-800 text-stone-300'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      All Stories ({adminStories.length})
                    </button>

                    <button
                      type="button"
                      onClick={() => setAdminTab('legal')}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium ${
                        adminTab === 'legal'
                          ? 'bg-emerald-800 text-amber-50'
                          : darkMode
                          ? 'bg-stone-800 text-stone-300'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      Policy Pages
                    </button>
                  </div>
                </div>

                {adminTab === 'create' && (
                  <form onSubmit={handleSaveStory} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                          Story Title
                        </label>
                        <input
                          type="text"
                          value={titleInput}
                          onChange={(e) => setTitleInput(e.target.value)}
                          placeholder="e.g., The Wisdom of Umar ibn Al-Khattab"
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                            darkMode
                              ? 'bg-stone-950 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-300 text-stone-900'
                          }`}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                          Category
                        </label>
                        <select
                          value={categoryInput}
                          onChange={(e) => setCategoryInput(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                            darkMode
                              ? 'bg-stone-950 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-300 text-stone-900'
                          }`}
                        >
                          {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Story Image Upload & URL */}
                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider">
                        Story Image (Gallery Upload ya Image Link)
                      </label>
                      <div className="flex items-center gap-3 flex-wrap">
                        <label
                          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                            darkMode
                              ? 'bg-stone-950 border-stone-700 text-stone-200 hover:bg-stone-800'
                              : 'bg-[#FAF8F5] border-stone-300 text-stone-800 hover:bg-stone-100'
                          }`}
                        >
                          <ImagePlus className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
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
                          value={imageUrlInput.startsWith('data:') ? '' : imageUrlInput}
                          onChange={(e) => setImageUrlInput(e.target.value)}
                          placeholder="Ya image URL paste karein (optional)"
                          className={`flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                            darkMode
                              ? 'bg-stone-950 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-300 text-stone-900'
                          }`}
                        />

                        {imageUrlInput && (
                          <button
                            type="button"
                            onClick={() => setImageUrlInput('')}
                            className="px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10"
                          >
                            Remove Image
                          </button>
                        )}
                      </div>

                      {imageUrlInput && (
                        <div className="pt-2">
                          <img
                            src={imageUrlInput}
                            alt="Story preview"
                            className="w-full max-w-xs h-40 object-cover rounded-xl border border-stone-300 dark:border-stone-700"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                        Short Excerpt / Summary
                      </label>
                      <input
                        type="text"
                        value={excerptInput}
                        onChange={(e) => setExcerptInput(e.target.value)}
                        placeholder="Brief summary shown on story cards (optional—auto-generated if blank)"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                          darkMode
                            ? 'bg-stone-950 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider">
                          Full Story Content
                        </label>
                        <span
                          className={`text-xs font-medium ${
                            wordCountPreview > 0 && wordCountPreview <= 2000
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : darkMode
                              ? 'text-stone-400'
                              : 'text-stone-500'
                          }`}
                        >
                          {wordCountPreview} words (Target: up to 2,000)
                        </span>
                      </div>
                      <textarea
                        rows={16}
                        value={contentInput}
                        onChange={(e) => setContentInput(e.target.value)}
                        placeholder="Write or paste your story here (up to 2,000 words). Separate paragraphs with a blank line..."
                        className={`w-full p-4 rounded-xl border text-sm leading-relaxed outline-none ${
                          darkMode
                            ? 'bg-stone-950 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>

                    <div className="flex items-center justify-between flex-wrap gap-4 pt-2">
                      <div className="flex items-center gap-3">
                        <label className="text-xs font-semibold uppercase tracking-wider">
                          Status:
                        </label>
                        <select
                          value={statusInput}
                          onChange={(e) =>
                            setStatusInput(e.target.value as 'draft' | 'published')
                          }
                          className={`px-3 py-1.5 rounded-lg border text-sm ${
                            darkMode
                              ? 'bg-stone-950 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-300 text-stone-900'
                          }`}
                        >
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2.5">
                        {editingStoryId && (
                          <button
                            type="button"
                            onClick={resetStoryForm}
                            className={`px-4 py-2.5 rounded-xl text-sm font-medium border ${
                              darkMode
                                ? 'border-stone-700 text-stone-300 hover:bg-stone-800'
                                : 'border-stone-300 text-stone-700 hover:bg-stone-100'
                            }`}
                          >
                            Cancel Edit
                          </button>
                        )}
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-800 text-amber-50 hover:bg-emerald-900"
                        >
                          <Upload className="w-4 h-4" />
                          <span>{editingStoryId ? 'Update Story' : 'Publish Story'}</span>
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {adminTab === 'manage' && (
                  <div className="space-y-3">
                    {adminStories.length === 0 ? (
                      <p className="text-sm text-stone-500 py-6 text-center">
                        No stories found in workspace.
                      </p>
                    ) : (
                      adminStories.map((st) => (
                        <div
                          key={st.id}
                          className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                            darkMode
                              ? 'bg-stone-950/60 border-stone-800'
                              : 'bg-[#FAF8F5] border-stone-200'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {st.imageUrl && (
                              <img
                                src={st.imageUrl}
                                alt={st.title}
                                className="w-14 h-14 rounded-lg object-cover shrink-0 border border-stone-200 dark:border-stone-700"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className="font-serif font-bold text-base truncate">{st.title}</span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                    st.status === 'published'
                                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                  }`}
                                >
                                  {st.status}
                                </span>
                              </div>
                              <div className="text-xs text-stone-500">
                                {st.category} • {st.readTime} • {st.publishedAt}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => startEditingStory(st)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium shrink-0 ${
                              darkMode
                                ? 'border-stone-700 text-stone-200 hover:bg-stone-800'
                                : 'border-stone-300 text-stone-700 hover:bg-stone-100'
                            }`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === 'legal' && (
                  <form onSubmit={handleSaveLegalPage} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                        Select Policy Page
                      </label>
                      <select
                        value={editLegalSlug}
                        onChange={(e) => setEditLegalSlug(e.target.value)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${
                          darkMode
                            ? 'bg-stone-950 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-300 text-stone-900'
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
                        Page Heading
                      </label>
                      <input
                        type="text"
                        value={editLegalTitle}
                        onChange={(e) => setEditLegalTitle(e.target.value)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${
                          darkMode
                            ? 'bg-stone-950 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                        Policy Content
                      </label>
                      <textarea
                        rows={10}
                        value={editLegalContent}
                        onChange={(e) => setEditLegalContent(e.target.value)}
                        className={`w-full p-4 rounded-xl border text-sm leading-relaxed ${
                          darkMode
                            ? 'bg-stone-950 border-stone-700 text-stone-100'
                            : 'bg-[#FAF8F5] border-stone-300 text-stone-900'
                        }`}
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-800 text-amber-50 hover:bg-emerald-900"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Policy Page</span>
                    </button>
                  </form>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer with Required Policy Links, Admin Button Next to Disclaimer & Mobile App Notice */}
      <footer
        className={`border-t mt-12 ${
          darkMode ? 'bg-stone-950 border-stone-800 text-stone-400' : 'bg-white border-stone-200 text-stone-600'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>Islamic Stories — Mobile &amp; Web Reading Edition</span>
          </div>

          <div className="flex items-center flex-wrap justify-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => openLegal('about-us')}
              className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => openLegal('contact-us')}
              className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              Contact Us
            </button>
            <button
              type="button"
              onClick={() => openLegal('privacy-policy')}
              className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => openLegal('terms-and-conditions')}
              className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => openLegal('disclaimer')}
              className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              Disclaimer
            </button>
            <button
              type="button"
              onClick={openAdmin}
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
