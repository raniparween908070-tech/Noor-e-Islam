/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen, Search, Bookmark, BookmarkCheck, Share2, Sun, Moon,
  Shield, Edit3, Save, X, ArrowLeft, CheckCircle2, AlertCircle,
  Smartphone, LogOut, Clock, Calendar, ChevronRight, Upload, RefreshCw, HelpCircle, ImagePlus, Home, Sparkles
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

  const [view, setView] = useState<'home' | 'story' | 'legal' | 'admin' | 'sawal' | 'sawal1'>('home');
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

  // 250 Din Ki Khubsurat Baate State
  const [sawalList, setSawalList] = useState<SawalJawabItem[]>([]);
  const [loadingSawal, setLoadingSawal] = useState<boolean>(false);
  const [sawalError, setSawalError] = useState<string>('');
  const [sawalSearch, setSawalSearch] = useState<string>('');
  const [expandedSawalIds, setExpandedSawalIds] = useState<number[]>([1]);

  // Din Ki Khubsurat Baate 1 State
  const [sawal1List, setSawal1List] = useState<SawalJawabItem[]>([]);
  const [loadingSawal1, setLoadingSawal1] = useState<boolean>(false);
  const [sawal1Error, setSawal1Error] = useState<string>('');
  const [sawal1Search, setSawal1Search] = useState<string>('');
  const [expandedSawal1Ids, setExpandedSawal1Ids] = useState<number[]>([1]);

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

  const goHome = () => {
    setView('home');
    setShowBookmarksOnly(false);
    setSelectedCategory('All');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSawalView = () => {
    setView('sawal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSawal1View = () => {
    setView('sawal1');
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

  const normalizeSawalItems = (rawData: unknown, defaultCategory: string): SawalJawabItem[] => {
    if (!Array.isArray(rawData)) return [];
    return rawData
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => ({
        id: typeof item.id === 'number' ? item.id : idx + 1,
        category: typeof item.category === 'string' && item.category.trim() ? item.category : defaultCategory,
        reference: typeof item.reference === 'string' ? item.reference : '',
        question: typeof item.question === 'string' ? item.question : '',
        answer: typeof item.answer === 'string' ? item.answer : '',
        samajh_urdu: typeof item.samajh_urdu === 'string' ? item.samajh_urdu : ''
      }))
      .filter((item) => item.question.trim().length > 0 && item.answer.trim().length > 0);
  };

  const loadSawalJawabData = async () => {
    setLoadingSawal(true);
    setSawalError('');
    try {
      let normalized: SawalJawabItem[] = [];

      try {
        const res = await fetch('/250-din-khubsurat-baate.json', { cache: 'no-store' });
        if (res.ok) {
          const jsonText = await res.text();
          const parsed = JSON.parse(jsonText);
          normalized = normalizeSawalItems(parsed, '250 Din Ki Khubsurat Baate');
        }
      } catch {
        // ignore and fallback
      }

      if (normalized.length === 0) {
        normalized = normalizeSawalItems(sawalDataJson, '250 Din Ki Khubsurat Baate');
      }

      if (normalized.length === 0) {
        throw new Error('JSON data khali hai ya format sahi nahi hai.');
      }

      setSawalList(normalized);
      setExpandedSawalIds([normalized[0].id]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '250 Din Ki Khubsurat Baate data load nahi ho saka.';
      setSawalError(msg);
      setSawalList([]);
    } finally {
      setLoadingSawal(false);
    }
  };

  const loadSawal1Data = async () => {
    setLoadingSawal1(true);
    setSawal1Error('');
    try {
      let normalized: SawalJawabItem[] = [];

      try {
        const res = await fetch('/250-din-khubsurat-baate1.json', { cache: 'no-store' });
        if (res.ok) {
          const jsonText = await res.text();
          const parsed = JSON.parse(jsonText);
          normalized = normalizeSawalItems(parsed, 'Din Ki Khubsurat Baate 1');
        }
      } catch {
        // ignore and fallback
      }

      if (normalized.length === 0) {
        normalized = normalizeSawalItems(sawalDataJson, 'Din Ki Khubsurat Baate 1');
      }

      if (normalized.length === 0) {
        throw new Error('Din Ki Khubsurat Baate 1 JSON data khali hai ya format sahi nahi hai.');
      }

      setSawal1List(normalized);
      setExpandedSawal1Ids([normalized[0].id]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Din Ki Khubsurat Baate 1 data load nahi ho saka.';
      setSawal1Error(msg);
      setSawal1List([]);
    } finally {
      setLoadingSawal1(false);
    }
  };

  const toggleSawalExpand = (id: number) => {
    setExpandedSawalIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSawal1Expand = (id: number) => {
    setExpandedSawal1Ids((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    fetchStories();
    fetchLegalPages();
    loadSawalJawabData();
    loadSawal1Data();
  }, []);

  useEffect(() => {
    if (view === 'sawal' && sawalList.length === 0 && !loadingSawal) {
      loadSawalJawabData();
    }
    if (view === 'sawal1' && sawal1List.length === 0 && !loadingSawal1) {
      loadSawal1Data();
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
          showToast('success', 'Story updated locally');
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
          showToast('success', 'Story saved locally');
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
      showToast('success', 'Story deleted');
      fetchAdminStories(adminToken);
      fetchStories();
    } catch {
      const updated = loadLocalFallbackStories().filter((item) => item.id !== id);
      saveLocalFallbackStories(updated);
      setAdminStories(updated);
      showToast('success', 'Story deleted locally');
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

  const filteredSawalList = sawalList.filter((item) => {
    if (!sawalSearch.trim()) return true;
    const q = sawalSearch.toLowerCase();
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.reference.toLowerCase().includes(q) ||
      (item.samajh_urdu && item.samajh_urdu.toLowerCase().includes(q))
    );
  });

  const filteredSawal1List = sawal1List.filter((item) => {
    if (!sawal1Search.trim()) return true;
    const q = sawal1Search.toLowerCase();
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.reference.toLowerCase().includes(q) ||
      (item.samajh_urdu && item.samajh_urdu.toLowerCase().includes(q))
    );
  });

  const activeLegalPage = legalPages[currentLegalSlug] || DEFAULT_LEGAL_PAGES[currentLegalSlug];
  const liveWordCount = contentInput.trim() ? contentInput.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        darkMode
          ? 'bg-[#111312] text-stone-100'
          : 'bg-[#FAF8F5] text-stone-900'
      }`}
    >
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => {
              handleBrandSecretTap();
              goHome();
            }}
            className="flex items-center gap-2.5 text-left focus:outline-none group shrink-0"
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
            <div className="hidden xs:block sm:block">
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

          {/* Right Navigation Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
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
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={openSawalView}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors shrink-0 ${
                view === 'sawal'
                  ? darkMode
                    ? 'bg-emerald-900/70 text-emerald-200 border-emerald-700'
                    : 'bg-[#14532D] text-white border-[#14532D]'
                  : darkMode
                  ? 'bg-stone-900/80 text-stone-300 border-stone-700 hover:bg-stone-800'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>250 Din Ki Khubsurat Baate</span>
              {sawalList.length > 0 && (
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                    view === 'sawal'
                      ? 'bg-white/20 text-white'
                      : darkMode
                      ? 'bg-stone-800 text-stone-300'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {sawalList.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={openSawal1View}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors shrink-0 ${
                view === 'sawal1'
                  ? darkMode
                    ? 'bg-emerald-900/70 text-emerald-200 border-emerald-700'
                    : 'bg-[#14532D] text-white border-[#14532D]'
                  : darkMode
                  ? 'bg-stone-900/80 text-stone-300 border-stone-700 hover:bg-stone-800'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Din Ki Khubsurat Baate 1</span>
              {sawal1List.length > 0 && (
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                    view === 'sawal1'
                      ? 'bg-white/20 text-white'
                      : darkMode
                      ? 'bg-stone-800 text-stone-300'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {sawal1List.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setView('home');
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
              <span className="hidden sm:inline">Saved</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  showBookmarksOnly && view === 'home'
                    ? 'bg-white/20 text-white'
                    : darkMode
                    ? 'bg-stone-800 text-stone-300'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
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
        {/* VIEW 1: HOME / STORY DIRECTORY */}
        {view === 'home' && (
          <div>
            {/* Editorial Hero */}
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
                  <span>Long-Form Narrative Archive</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.15] mb-4">
                  Timeless Stories of Faith, Character &amp; Wisdom
                </h1>
                <p
                  className={`text-sm sm:text-base leading-relaxed mb-6 ${
                    darkMode ? 'text-stone-300' : 'text-stone-600'
                  }`}
                >
                  Read thoughtful stories drawn from prophetic journeys, noble companions,
                  moral reflections, and Islamic history—crafted for calm, focused reading.
                </p>

                {/* Quick Link Cards */}
                <div className="flex flex-wrap gap-3 mb-6">
                  <button
                    type="button"
                    onClick={openSawalView}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                      darkMode
                        ? 'bg-emerald-950/70 text-emerald-200 border-emerald-800/70 hover:bg-emerald-900/70'
                        : 'bg-white text-[#14532D] border-emerald-200 hover:bg-emerald-50'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>250 Din Ki Khubsurat Baate</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={openSawal1View}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                      darkMode
                        ? 'bg-emerald-950/70 text-emerald-200 border-emerald-800/70 hover:bg-emerald-900/70'
                        : 'bg-white text-[#14532D] border-emerald-200 hover:bg-emerald-50'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Din Ki Khubsurat Baate 1</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Search Input */}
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
                    placeholder="Search stories by title, theme, or topic..."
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

            {/* Category Filter Pills */}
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

            {/* Stories Grid */}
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
                className={`text-center py-16 px-6 rounded-2xl border ${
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
                        {/* Story Image or Monogram Badge */}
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

                        {/* Title */}
                        <h2 className="font-serif text-xl font-bold leading-snug mb-2.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                          {story.title}
                        </h2>

                        {/* Excerpt */}
                        <p
                          className={`text-sm leading-relaxed line-clamp-3 mb-5 ${
                            darkMode ? 'text-stone-400' : 'text-stone-600'
                          }`}
                        >
                          {story.excerpt}
                        </p>
                      </div>

                      {/* Footer Meta */}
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

        {/* VIEW 2: 250 DIN KI KHUBSURAT BAATE */}
        {view === 'sawal' && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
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

              <button
                type="button"
                onClick={loadSawalJawabData}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border transition-colors ${
                  darkMode
                    ? 'bg-stone-900 border-stone-700 text-stone-300 hover:bg-stone-800'
                    : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingSawal ? 'animate-spin' : ''}`} />
                <span>Reload List</span>
              </button>
            </div>

            <div
              className={`rounded-2xl p-6 sm:p-8 border mb-6 ${
                darkMode
                  ? 'bg-[#161918] border-stone-800'
                  : 'bg-white border-stone-200'
              }`}
            >
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full mb-3 border ${
                  darkMode
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                    : 'bg-emerald-50 text-[#14532D] border-emerald-200'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Quran &amp; Hadith — Hindi</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold mb-2">
                250 Din Ki Khubsurat Baate
              </h1>
              <p
                className={`text-sm mb-5 ${
                  darkMode ? 'text-stone-400' : 'text-stone-600'
                }`}
              >
                Title par tap karein aur poori Quran/Hadith baat aur Urdu samajh dekhein.
              </p>

              <div className="relative">
                <Search
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                    darkMode ? 'text-stone-400' : 'text-stone-400'
                  }`}
                />
                <input
                  type="text"
                  value={sawalSearch}
                  onChange={(e) => setSawalSearch(e.target.value)}
                  placeholder="Din, title, hadith ya hawala search karein..."
                  className={`w-full pl-10 pr-9 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 ${
                    darkMode
                      ? 'bg-stone-900 border-stone-700 text-stone-100 placeholder-stone-500 focus:ring-emerald-700'
                      : 'bg-[#FAF8F5] border-stone-200 text-stone-900 placeholder-stone-400 focus:ring-[#14532D]/20'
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
              <div className="space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className={`h-16 rounded-2xl border animate-pulse ${
                      darkMode ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200'
                    }`}
                  />
                ))}
              </div>
            ) : sawalError ? (
              <div
                className={`rounded-2xl p-6 border text-center ${
                  darkMode ? 'bg-red-950/30 border-red-900/60 text-red-200' : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <p className="font-semibold mb-2">Data Load Error</p>
                <p className="text-sm mb-4">{sawalError}</p>
                <button
                  type="button"
                  onClick={loadSawalJawabData}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-[#14532D] text-white"
                >
                  Dobara Try Karein
                </button>
              </div>
            ) : filteredSawalList.length === 0 ? (
              <div
                className={`rounded-2xl p-10 border text-center ${
                  darkMode ? 'bg-[#161918] border-stone-800' : 'bg-white border-stone-200'
                }`}
              >
                <p className="font-serif text-lg font-semibold mb-1">Koi baat nahi mili</p>
                <p className={`text-sm ${darkMode ? 'text-stone-400' : 'text-stone-500'}`}>
                  Koi doosra shabd ya din number likh kar search karein.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSawalList.map((item) => {
                  const isOpen = expandedSawalIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border overflow-hidden transition-colors ${
                        darkMode
                          ? 'bg-[#161918] border-stone-800'
                          : 'bg-white border-stone-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSawalExpand(item.id)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                              darkMode
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                                : 'bg-emerald-50 text-[#14532D] border border-emerald-200'
                            }`}
                          >
                            #{item.id}
                          </span>
                          <span className="font-serif font-bold text-base sm:text-lg leading-snug">
                            {item.question}
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-90 text-emerald-600 dark:text-emerald-400' : 'text-stone-400'
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div
                          className={`px-5 pb-5 pt-3 border-t space-y-3 ${
                            darkMode
                              ? 'border-stone-800/80 text-stone-200'
                              : 'border-stone-100 text-stone-800'
                          }`}
                        >
                          {item.reference && (
                            <p
                              className={`text-xs font-semibold ${
                                darkMode ? 'text-amber-300' : 'text-amber-800'
                              }`}
                            >
                              Hawala: {item.reference}
                            </p>
                          )}
                          <p className="text-sm sm:text-base leading-relaxed">
                            {item.answer}
                          </p>
                          {item.samajh_urdu && (
                            <div
                              dir="rtl"
                              className={`p-3.5 rounded-xl text-sm leading-relaxed border ${
                                darkMode
                                  ? 'bg-stone-900/80 border-stone-800 text-emerald-200'
                                  : 'bg-[#FAF8F5] border-stone-200/80 text-stone-800'
                              }`}
                            >
                              <span className="block text-xs font-semibold mb-1 opacity-75">
                                اردو خلاصہ:
                              </span>
                              {item.samajh_urdu}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2B: DIN KI KHUBSURAT BAATE 1 */}
        {view === 'sawal1' && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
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

              <button
                type="button"
                onClick={loadSawal1Data}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border transition-colors ${
                  darkMode
                    ? 'bg-stone-900 border-stone-700 text-stone-300 hover:bg-stone-800'
                    : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingSawal1 ? 'animate-spin' : ''}`} />
                <span>Reload List</span>
              </button>
            </div>

            <div
              className={`rounded-2xl p-6 sm:p-8 border mb-6 ${
                darkMode
                  ? 'bg-[#161918] border-stone-800'
                  : 'bg-white border-stone-200'
              }`}
            >
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full mb-3 border ${
                  darkMode
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                    : 'bg-emerald-50 text-[#14532D] border-emerald-200'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Quran &amp; Hadith — Hindi (Set 1)</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl font-bold mb-2">
                Din Ki Khubsurat Baate 1
              </h1>
              <p
                className={`text-sm mb-5 ${
                  darkMode ? 'text-stone-400' : 'text-stone-600'
                }`}
              >
                Title par tap karein aur poori baat aur Urdu samajh dekhein.
              </p>

              <div className="relative">
                <Search
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                    darkMode ? 'text-stone-400' : 'text-stone-400'
                  }`}
                />
                <input
                  type="text"
                  value={sawal1Search}
                  onChange={(e) => setSawal1Search(e.target.value)}
                  placeholder="Din, title, hadith ya hawala search karein..."
                  className={`w-full pl-10 pr-9 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 ${
                    darkMode
                      ? 'bg-stone-900 border-stone-700 text-stone-100 placeholder-stone-500 focus:ring-emerald-700'
                      : 'bg-[#FAF8F5] border-stone-200 text-stone-900 placeholder-stone-400 focus:ring-[#14532D]/20'
                  }`}
                />
                {sawal1Search && (
                  <button
                    type="button"
                    onClick={() => setSawal1Search('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {loadingSawal1 ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className={`h-16 rounded-2xl border animate-pulse ${
                      darkMode ? 'bg-stone-900/60 border-stone-800' : 'bg-white border-stone-200'
                    }`}
                  />
                ))}
              </div>
            ) : sawal1Error ? (
              <div
                className={`rounded-2xl p-6 border text-center ${
                  darkMode ? 'bg-red-950/30 border-red-900/60 text-red-200' : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <p className="font-semibold mb-2">Data Load Error</p>
                <p className="text-sm mb-4">{sawal1Error}</p>
                <button
                  type="button"
                  onClick={loadSawal1Data}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-[#14532D] text-white"
                >
                  Dobara Try Karein
                </button>
              </div>
            ) : filteredSawal1List.length === 0 ? (
              <div
                className={`rounded-2xl p-10 border text-center ${
                  darkMode ? 'bg-[#161918] border-stone-800' : 'bg-white border-stone-200'
                }`}
              >
                <p className="font-serif text-lg font-semibold mb-1">Koi baat nahi mili</p>
                <p className={`text-sm ${darkMode ? 'text-stone-400' : 'text-stone-500'}`}>
                  Koi doosra shabd ya din number likh kar search karein.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSawal1List.map((item) => {
                  const isOpen = expandedSawal1Ids.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border overflow-hidden transition-colors ${
                        darkMode
                          ? 'bg-[#161918] border-stone-800'
                          : 'bg-white border-stone-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSawal1Expand(item.id)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                              darkMode
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                                : 'bg-emerald-50 text-[#14532D] border border-emerald-200'
                            }`}
                          >
                            #{item.id}
                          </span>
                          <span className="font-serif font-bold text-base sm:text-lg leading-snug">
                            {item.question}
                          </span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-90 text-emerald-600 dark:text-emerald-400' : 'text-stone-400'
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div
                          className={`px-5 pb-5 pt-3 border-t space-y-3 ${
                            darkMode
                              ? 'border-stone-800/80 text-stone-200'
                              : 'border-stone-100 text-stone-800'
                          }`}
                        >
                          {item.reference && (
                            <p
                              className={`text-xs font-semibold ${
                                darkMode ? 'text-amber-300' : 'text-amber-800'
                              }`}
                            >
                              Hawala: {item.reference}
                            </p>
                          )}
                          <p className="text-sm sm:text-base leading-relaxed">
                            {item.answer}
                          </p>
                          {item.samajh_urdu && (
                            <div
                              dir="rtl"
                              className={`p-3.5 rounded-xl text-sm leading-relaxed border ${
                                darkMode
                                  ? 'bg-stone-900/80 border-stone-800 text-emerald-200'
                                  : 'bg-[#FAF8F5] border-stone-200/80 text-stone-800'
                              }`}
                            >
                              <span className="block text-xs font-semibold mb-1 opacity-75">
                                اردو خلاصہ:
                              </span>
                              {item.samajh_urdu}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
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
                {/* Admin Tabs */}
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
                    {editingStoryId ? 'Edit Story' : 'New Story'}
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

                {/* Tab 1: Create / Edit Story */}
                {adminTab === 'create' && (
                  <form
                    onSubmit={handleSaveStory}
                    className={`rounded-2xl p-6 sm:p-8 border space-y-5 ${
                      darkMode
                        ? 'bg-[#161918] border-stone-800'
                        : 'bg-white border-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-serif text-xl font-bold">
                        {editingStoryId ? 'Edit Story' : 'Publish New Story'}
                      </h2>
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                          Title
                        </label>
                        <input
                          type="text"
                          value={titleInput}
                          onChange={(e) => setTitleInput(e.target.value)}
                          placeholder="Story title"
                          className={`w-full px-3.5 py-2.5 rounded-xl text-sm border ${
                            darkMode
                              ? 'bg-stone-900 border-stone-700 text-stone-100'
                              : 'bg-[#FAF8F5] border-stone-200 text-stone-900'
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
                    </div>

                    {/* Image Upload + URL */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                        Story Image (Optional)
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
                        Excerpt (Optional)
                      </label>
                      <input
                        type="text"
                        value={excerptInput}
                        onChange={(e) => setExcerptInput(e.target.value)}
                        placeholder="Short summary shown on story card..."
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
                          Full Story Content
                        </label>
                        <span className="text-xs text-stone-500">
                          {liveWordCount} / 2,000 words
                        </span>
                      </div>
                      <textarea
                        rows={12}
                        value={contentInput}
                        onChange={(e) => setContentInput(e.target.value)}
                        placeholder="Write up to 2,000 words..."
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
                        <Save className="w-4 h-4" />
                        <span>{editingStoryId ? 'Update Story' : 'Publish Story'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Tab 2: Manage Stories */}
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
                        No stories found. Create your first story in the New Story tab.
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

                {/* Tab 3: Edit Policy Pages */}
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
            <button type="button" onClick={openSawalView} className="hover:underline">
              250 Din Ki Khubsurat Baate
            </button>
            <button type="button" onClick={openSawal1View} className="hover:underline">
              Din Ki Khubsurat Baate 1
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
