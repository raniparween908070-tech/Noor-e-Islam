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

type SiteLang = 'en' | 'hi' | 'ur';

interface StoryItem {
  id: string;
  title: string;
  titleHi?: string;
  titleUr?: string;
  category: string;
  excerpt: string;
  excerptHi?: string;
  excerptUr?: string;
  content: string;
  contentHi?: string;
  contentUr?: string;
  readTime: string;
  publishedAt: string;
  status: 'draft' | 'published';
  imageUrl?: string;
}

interface GridTile {
  id: string;
  title: string;
  titleHi: string;
  titleUr: string;
  section: string;
  sectionHi: string;
  sectionUr: string;
  iconKey: string;
}

interface TopicCard {
  id: string;
  subLabel: string;
  heading: string;
  narrator: string;
  bodyHindi: string;
  bodyRoman: string;
  bodyUrdu?: string;
  reference: string;
}

type PostType = 'auto' | 'story' | 'quote' | 'dua' | 'hadees';

const WORKER_API_URL = 'https://noor-e-islam.mdsabbir1254783.workers.dev/api/islamic-ask';
const MAX_ISLAMIC_QUESTIONS = 2;
const ISLAMIC_Q_STORAGE_KEY = 'noor_e_islam_q_count_v1';
const SITE_LANG_STORAGE_KEY = 'is_site_lang';
const TRANS_CACHE_STORAGE_KEY = 'is_dynamic_trans_v1';

const LANG_OPTIONS: { code: SiteLang; label: string }[] = [
  { code: 'hi', label: 'हिन्दी' },
  { code: 'en', label: 'English' },
  { code: 'ur', label: 'اردو' }
];

const CATEGORY_LABELS: Record<string, { en: string; hi: string; ur: string }> = {
  All: { en: 'All', hi: 'सभी', ur: 'سب' },
  Prophets: { en: 'Prophets', hi: 'पैग़म्बर', ur: 'انبیاء' },
  Sahaba: { en: 'Sahaba', hi: 'सहाबा', ur: 'صحابہ' },
  'Moral Hikmah': { en: 'Moral Hikmah', hi: 'नैतिक हिकमत', ur: 'اخلاقی حکمت' },
  'Islamic History': { en: 'Islamic History', hi: 'इस्लामी इतिहास', ur: 'اسلامی تاریخ' },
  Akhlaq: { en: 'Akhlaq', hi: 'अख़लाक़', ur: 'اخلاق' },
  Quotes: { en: 'Quotes', hi: 'अक़वाल', ur: 'اقوال' }
};

const CATEGORIES = ['All', 'Prophets', 'Sahaba', 'Moral Hikmah', 'Islamic History', 'Akhlaq', 'Quotes'];

const MENU_GROUPS: {
  heading: string;
  headingHi: string;
  headingUr: string;
  links: { label: string; labelHi: string; labelUr: string; topicId?: string; category?: string }[];
}[] = [
  {
    heading: 'Duas',
    headingHi: 'दुआएँ',
    headingUr: 'دعائیں',
    links: [
      { label: 'Dua for Travel', labelHi: 'सफ़र की दुआ', labelUr: 'سفر کی دعا', topicId: 'safar-dua' },
      { label: 'Intimacy Dua', labelHi: 'हमबिस्तरी की दुआ', labelUr: 'ہمبستری کی دعا', topicId: 'humbistari-dua' },
      { label: 'Dua for Pain', labelHi: 'दर्द की दुआ', labelUr: 'درد کی دعا', topicId: 'dard-dua' },
      { label: 'Dua for Evil Eye', labelHi: 'नज़र उतारने की दुआ', labelUr: 'نظر اتارنے کی دعا', topicId: 'nazar-dua' },
      { label: 'Dua for Restlessness', labelHi: 'बेचैनी की दुआ', labelUr: 'بے چینی کی دعا', topicId: 'bechaini-dua' },
      { label: 'Dua in Sajdah', labelHi: 'सजदे की दुआ', labelUr: 'سجدے کی دعا', topicId: 'sajde-dua' }
    ]
  },
  {
    heading: 'Namaz',
    headingHi: 'नमाज़',
    headingUr: 'نماز',
    links: [
      { label: 'Dua After Azan', labelHi: 'अज़ान के बाद की दुआ', labelUr: 'اذان کے بعد کی دعا', topicId: 'azan-dua' },
      { label: 'Method of Namaz', labelHi: 'नमाज़ का तरीक़ा', labelUr: 'نماز کا طریقہ', topicId: 'namaz-tarika' },
      { label: 'Surahs for Namaz', labelHi: 'नमाज़ की सूरह', labelUr: 'نماز کی سورتیں', topicId: 'namaz-surah' },
      { label: 'Attahiyat', labelHi: 'अत्तहियात', labelUr: 'التحیات', topicId: 'attahiyat-hindi' },
      { label: 'Darood Sharif', labelHi: 'दरूद शरीफ़', labelUr: 'درود شریف', topicId: 'darood-sharif' },
      { label: 'Kalma', labelHi: 'कलिमा', labelUr: 'کلمہ', topicId: 'kalma-hindi' }
    ]
  },
  {
    heading: 'Meaning & General',
    headingHi: 'अर्थ और सामान्य',
    headingUr: 'معانی اور عمومی',
    links: [
      { label: 'Munafiq Meaning', labelHi: 'मुनाफ़िक़ का अर्थ', labelUr: 'منافق کا مطلب', topicId: 'munafiq-meaning' },
      { label: 'Inna Lillahi Meaning', labelHi: 'इन्ना लिल्लाहि का अर्थ', labelUr: 'انا للہ کا مطلب', topicId: 'inna-lillahi-meaning' },
      { label: 'Jazakallah Khair Meaning', labelHi: 'जज़ाकल्लाह ख़ैर का अर्थ', labelUr: 'جزاک اللہ خیر کا مطلب', topicId: 'jazakallah-khair' },
      { label: 'Quran', labelHi: 'क़ुरआन', labelUr: 'قرآن', topicId: 'quran-taruf' },
      { label: 'Hadees', labelHi: 'हदीस', labelUr: 'حدیث', topicId: 'hadees-hindi' },
      { label: 'Islamic Quiz', labelHi: 'इस्लामी क्विज़', labelUr: 'اسلامی کوئز', topicId: 'islamic-quiz' },
      { label: 'Articles', labelHi: 'लेख', labelUr: 'مضامین', category: 'All' }
    ]
  }
];

const GRID_SECTIONS: { title: string; titleHi: string; titleUr: string; items: GridTile[] }[] = [
  {
    title: 'Quick Links',
    titleHi: 'त्वरित लिंक',
    titleUr: 'فوری لنکس',
    items: [
      { id: 'hadees-hindi', title: 'Hadees in Hindi', titleHi: 'हदीस हिन्दी में', titleUr: 'حدیث ہندی میں', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'scroll' },
      { id: 'hadees-roman', title: 'Hadees in Roman', titleHi: 'हदीस रोमन में', titleUr: 'حدیث رومن میں', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'languages' },
      { id: 'islamic-quiz', title: 'Islamic Quiz', titleHi: 'इस्लामी क्विज़', titleUr: 'اسلامی کوئز', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'help' },
      { id: 'quran-taruf', title: 'Introduction to Quran', titleHi: 'क़ुरआन का परिचय', titleUr: 'قرآن کا تعارف', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'book' },
      { id: 'azan-dua', title: 'Dua After Azan', titleHi: 'अज़ान के बाद की दुआ', titleUr: 'اذان کے بعد کی دعا', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'mosque' },
      { id: 'namaz-tarika', title: 'Method of Namaz', titleHi: 'नमाज़ का तरीक़ा', titleUr: 'نماز کا طریقہ', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'sparkles' },
      { id: 'namaz-surah', title: 'Surahs for Namaz', titleHi: 'नमाज़ की सूरह', titleUr: 'نماز کی سورتیں', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'bookmarked' },
      { id: 'attahiyat-hindi', title: 'Attahiyat', titleHi: 'अत्तहियात', titleUr: 'التحیات', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'scale' },
      { id: 'munafiq-meaning', title: 'Munafiq Meaning', titleHi: 'मुनाफ़िक़ का अर्थ', titleUr: 'منافق کا مطلب', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'users' },
      { id: 'safar-dua', title: 'Dua for Travel', titleHi: 'सफ़र की दुआ', titleUr: 'سفر کی دعا', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'car' },
      { id: 'humbistari-dua', title: 'Intimacy Dua', titleHi: 'हमबिस्तरी की दुआ', titleUr: 'ہمبستری کی دعا', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'heart' },
      { id: 'dard-dua', title: 'Dua for Pain', titleHi: 'दर्द की दुआ', titleUr: 'درد کی دعا', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'activity' },
      { id: 'nazar-dua', title: 'Dua for Evil Eye', titleHi: 'नज़र उतारने की दुआ', titleUr: 'نظر اتارنے کی دعا', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'eye' },
      { id: 'darood-sharif', title: 'Darood Sharif', titleHi: 'दरूद शरीफ़', titleUr: 'درود شریف', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'award' },
      { id: 'kalma-hindi', title: 'Kalma', titleHi: 'कलिमा', titleUr: 'کلمہ', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'moonstar' },
      { id: 'jazakallah-khair', title: 'Jazakallah Khair', titleHi: 'जज़ाकल्लाह ख़ैर', titleUr: 'جزاک اللہ خیر', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'smile' },
      { id: 'sajde-dua', title: 'Dua in Sajdah', titleHi: 'सजदे की दुआ', titleUr: 'سجدے کی دعا', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'compass' },
      { id: 'subah-sham-dua', title: 'Morning & Evening Duas', titleHi: 'सुबह और शाम की दुआएँ', titleUr: 'صبح و شام کی دعائیں', section: 'Quick Links', sectionHi: 'त्वरित लिंक', sectionUr: 'فوری لنکس', iconKey: 'sunrise' }
    ]
  },
  {
    title: 'Additional Duas & Prayers',
    titleHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ',
    titleUr: 'مزید دعائیں اور مناجات',
    items: [
      { id: 'bechaini-dua', title: 'Dua for Restlessness', titleHi: 'बेचैनी की दुआ', titleUr: 'بے چینی کی دعا', section: 'Additional Duas & Prayers', sectionHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ', sectionUr: 'مزید دعائیں اور مناجات', iconKey: 'smile' },
      { id: 'darr-ghabrahat-dua', title: 'Dua for Fear & Anxiety', titleHi: 'डर और घबराहट की दुआ', titleUr: 'ڈر اور گھبراہٹ کی دعا', section: 'Additional Duas & Prayers', sectionHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ', sectionUr: 'مزید دعائیں اور مناجات', iconKey: 'shieldalert' },
      { id: 'qabr-ziyarat-dua', title: 'Graveyard Ziyarat Dua', titleHi: 'क़ब्र की ज़ियारत की दुआ', titleUr: 'قبر کی زیارت کی دعا', section: 'Additional Duas & Prayers', sectionHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ', sectionUr: 'مزید دعائیں اور مناجات', iconKey: 'mosque' },
      { id: 'chand-dekhne-dua', title: 'Dua on Seeing Moon', titleHi: 'चाँद देखने की दुआ', titleUr: 'چاند دیکھنے کی دعا', section: 'Additional Duas & Prayers', sectionHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ', sectionUr: 'مزید دعائیں اور مناجات', iconKey: 'moonstar' },
      { id: 'arafa-dua', title: 'Dua on Day of Arafa', titleHi: 'अरफ़ा के दिन की दुआ', titleUr: 'عرفہ کے دن کی دعا', section: 'Additional Duas & Prayers', sectionHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ', sectionUr: 'مزید دعائیں اور مناجات', iconKey: 'sparkles' },
      { id: 'sehri-iftari-dua', title: 'Sehri & Iftar Dua', titleHi: 'सहरी और इफ़्तार की दुआ', titleUr: 'سحری اور افطار کی دعا', section: 'Additional Duas & Prayers', sectionHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ', sectionUr: 'مزید دعائیں اور مناجات', iconKey: 'utensils' },
      { id: 'humbistari-tarika', title: 'Etiquette of Intimacy', titleHi: 'हमबिस्तरी का तरीक़ा', titleUr: 'ہمبستری کا طریقہ', section: 'Additional Duas & Prayers', sectionHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ', sectionUr: 'مزید دعائیں اور مناجات', iconKey: 'users' },
      { id: 'dard-dua-2', title: 'Dua for Relief from Pain', titleHi: 'दर्द से राहत की दुआ', titleUr: 'درد سے آرام کی دعا', section: 'Additional Duas & Prayers', sectionHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ', sectionUr: 'مزید دعائیں اور مناجات', iconKey: 'heart' },
      { id: 'bimar-pursi-dua', title: 'Dua When Visiting Sick', titleHi: 'बीमार की मिज़ाजपुर्सी की दुआ', titleUr: 'بیمار کی عیادت کی دعا', section: 'Additional Duas & Prayers', sectionHi: 'अतिरिक्त दुआएँ और प्रार्थनाएँ', sectionUr: 'مزید دعائیں اور مناجات', iconKey: 'activity' }
    ]
  },
  {
    title: 'Quran & Hadith',
    titleHi: 'क़ुरआन और हदीस',
    titleUr: 'قرآن اور حدیث',
    items: [
      { id: '40-rabbana-duas', title: '40 Rabbana Duas', titleHi: '40 रब्बना दुआएँ', titleUr: '40 ربنا دعائیں', section: 'Quran & Hadith', sectionHi: 'क़ुरआन और हदीस', sectionUr: 'قرآن اور حدیث', iconKey: 'book' },
      { id: 'quran-taruf-2', title: 'About the Quran', titleHi: 'क़ुरआन का तारुफ़', titleUr: 'قرآن کا تعارف', section: 'Quran & Hadith', sectionHi: 'क़ुरआन और हदीस', sectionUr: 'قرآن اور حدیث', iconKey: 'bookmarked' },
      { id: 'quran-hindi-pdf', title: 'Quran Hindi PDF', titleHi: 'क़ुरआन हिन्दी PDF', titleUr: 'قرآن ہندی PDF', section: 'Quran & Hadith', sectionHi: 'क़ुरआन और हदीस', sectionUr: 'قرآن اور حدیث', iconKey: 'file' },
      { id: 'bukhari-hindi-pdf', title: 'Sahih Bukhari Hindi (PDF)', titleHi: 'सहीह बुख़ारी हिन्दी (PDF)', titleUr: 'صحیح بخاری ہندی (PDF)', section: 'Quran & Hadith', sectionHi: 'क़ुरआन और हदीस', sectionUr: 'قرآن اور حدیث', iconKey: 'file' },
      { id: 'bukhari-roman-pdf', title: 'Sahih Bukhari Roman (PDF)', titleHi: 'सहीह बुख़ारी रोमन (PDF)', titleUr: 'صحیح بخاری رومن (PDF)', section: 'Quran & Hadith', sectionHi: 'क़ुरआन और हदीस', sectionUr: 'قرآن اور حدیث', iconKey: 'file' },
      { id: 'hadees-acchi-baatein', title: 'Good Sayings of Hadith', titleHi: 'हदीस की अच्छी बातें', titleUr: 'حدیث کی اچھی باتیں', section: 'Quran & Hadith', sectionHi: 'क़ुरआन और हदीस', sectionUr: 'قرآن اور حدیث', iconKey: 'scroll' },
      { id: 'moon-splitting-hadith', title: 'Moon Splitting in Hadith', titleHi: 'चाँद के दो टुकड़े होने की हदीस', titleUr: 'چاند کے دو ٹکڑے ہونے کی حدیث', section: 'Quran & Hadith', sectionHi: 'क़ुरआन और हदीस', sectionUr: 'قرآن اور حدیث', iconKey: 'moonstar' },
      { id: '99-qeemti-baatein', title: '99 Precious Teachings', titleHi: '99 क़ीमती बातें', titleUr: '99 قیمتی باتیں', section: 'Quran & Hadith', sectionHi: 'क़ुरआन और हदीस', sectionUr: 'قرآن اور حدیث', iconKey: 'layers' },
      { id: 'nikah-masail', title: 'Nikah Rulings', titleHi: 'निकाह के मसाइल', titleUr: 'نکاح کے مسائل', section: 'Quran & Hadith', sectionHi: 'क़ुरआन और हदीस', sectionUr: 'قرآن اور حدیث', iconKey: 'heart' }
    ]
  },
  {
    title: 'Islamic Teachings',
    titleHi: 'इस्लामी शिक्षाएँ',
    titleUr: 'اسلامی تعلیمات',
    items: [
      { id: 'allah-parichay', title: 'Knowing Allah', titleHi: 'अल्लाह का परिचय', titleUr: 'اللہ کا تعارف', section: 'Islamic Teachings', sectionHi: 'इस्लामी शिक्षाएँ', sectionUr: 'اسلامی تعلیمات', iconKey: 'crown' },
      { id: 'islam-kitna-purana', title: 'How Old is Islam', titleHi: 'इस्लाम कितना पुराना है', titleUr: 'اسلام کتنا پرانا ہے', section: 'Islamic Teachings', sectionHi: 'इस्लामी शिक्षाएँ', sectionUr: 'اسلامی تعلیمات', iconKey: 'globe' },
      { id: 'aqiqah-tarika', title: 'How to Perform Aqiqah', titleHi: 'अक़ीक़ा कैसे करें', titleUr: 'عقیقہ کیسے کریں', section: 'Islamic Teachings', sectionHi: 'इस्लामी शिक्षाएँ', sectionUr: 'اسلامی تعلیمات', iconKey: 'baby' },
      { id: 'astaghfar-dua', title: 'Dua for Forgiveness', titleHi: 'इस्तिग़फ़ार की दुआ', titleUr: 'استغفار کی دعا', section: 'Islamic Teachings', sectionHi: 'इस्लामी शिक्षाएँ', sectionUr: 'اسلامی تعلیمات', iconKey: 'sparkles' },
      { id: 'jume-ka-din', title: 'Jumu’ah (Friday)', titleHi: 'जुमे का दिन (शुक्रवार)', titleUr: 'جمعہ کا دن', section: 'Islamic Teachings', sectionHi: 'इस्लामी शिक्षाएँ', sectionUr: 'اسلامی تعلیمات', iconKey: 'calendar' },
      { id: 'islamic-12-months', title: 'Islamic 12 Months', titleHi: 'इस्लामी 12 महीने', titleUr: 'اسلامی 12 مہینے', section: 'Islamic Teachings', sectionHi: 'इस्लामी शिक्षाएँ', sectionUr: 'اسلامی تعلیمات', iconKey: 'calendar' },
      { id: 'inshallah-meaning', title: 'Inshallah Meaning', titleHi: 'इंशाअल्लाह का अर्थ', titleUr: 'انشاء اللہ کا مطلب', section: 'Islamic Teachings', sectionHi: 'इस्लामी शिक्षाएँ', sectionUr: 'اسلامی تعلیمات', iconKey: 'check' },
      { id: 'inna-lillahi-meaning', title: 'Inna Lillahi Meaning', titleHi: 'इन्ना लिल्लाहि का अर्थ', titleUr: 'انا للہ کا مطلب', section: 'Islamic Teachings', sectionHi: 'इस्लामी शिक्षाएँ', sectionUr: 'اسلامی تعلیمات', iconKey: 'flame' },
      { id: 'miya-biwi-huqooq', title: 'Spousal Rights (PDF)', titleHi: 'मियाँ-बीवी के हुक़ूक़ (PDF)', titleUr: 'میاں بیوی کے حقوق (PDF)', section: 'Islamic Teachings', sectionHi: 'इस्लामी शिक्षाएँ', sectionUr: 'اسلامی تعلیمات', iconKey: 'file' }
    ]
  },
  {
    title: 'Eid & Special Occasions',
    titleHi: 'ईद और ख़ास अवसर',
    titleUr: 'عید اور خاص مواقع',
    items: [
      { id: 'eid-namaz-tarika', title: 'Method of Eid Namaz', titleHi: 'ईद की नमाज़ का तरीक़ा', titleUr: 'عید کی نماز کا طریقہ', section: 'Eid & Special Occasions', sectionHi: 'ईद और ख़ास अवसर', sectionUr: 'عید اور خاص مواقع', iconKey: 'mosque' },
      { id: '12-rabi-ul-awwal', title: '12 Rabi ul Awwal', titleHi: '12 रबीउल अव्वल', titleUr: '12 ربیع الاول', section: 'Eid & Special Occasions', sectionHi: 'ईद और ख़ास अवसर', sectionUr: 'عید اور خاص مواقع', iconKey: 'sparkles' },
      { id: 'shab-e-meraj', title: 'Shab-e-Meraj', titleHi: 'शब-ए-मेराज', titleUr: 'شب معراج', section: 'Eid & Special Occasions', sectionHi: 'ईद और ख़ास अवसर', sectionUr: 'عید اور خاص مواقع', iconKey: 'rocket' },
      { id: 'shab-e-barat', title: 'Shab-e-Barat (15 Shaban)', titleHi: 'शब-ए-बरात (15 शाबान)', titleUr: 'شب برأت (15 شعبان)', section: 'Eid & Special Occasions', sectionHi: 'ईद और ख़ास अवसर', sectionUr: 'عید اور خاص مواقع', iconKey: 'moonstar' },
      { id: 'shab-e-qadr', title: 'Laylat ul Qadr', titleHi: 'लैलतुल क़द्र (शब-ए-क़द्र)', titleUr: 'لیلۃ القدر', section: 'Eid & Special Occasions', sectionHi: 'ईद और ख़ास अवसर', sectionUr: 'عید اور خاص مواقع', iconKey: 'star' },
      { id: 'muharram-roza', title: 'Muharram Fasting (Ashura)', titleHi: 'मुहर्रम का रोज़ा (आशूरा)', titleUr: 'محرم کا روزہ (عاشورہ)', section: 'Eid & Special Occasions', sectionHi: 'ईद और ख़ास अवसर', sectionUr: 'عید اور خاص مواقع', iconKey: 'calendar' },
      { id: 'youm-e-arfa', title: 'Day of Arafah Fast', titleHi: 'यौमे अरफ़ा का रोज़ा', titleUr: 'یوم عرفہ کا روزہ', section: 'Eid & Special Occasions', sectionHi: 'ईद और ख़ास अवसर', sectionUr: 'عید اور خاص مواقع', iconKey: 'compass' },
      { id: 'maidane-hashr', title: 'Maidane Hashr Series', titleHi: 'मैदाने हश्र सीरीज़', titleUr: 'میدان حشر سیریز', section: 'Eid & Special Occasions', sectionHi: 'ईद और ख़ास अवसर', sectionUr: 'عید اور خاص مواقع', iconKey: 'layers' },
      { id: 'taziya-kya-hota-hai', title: 'What is Taziya?', titleHi: 'ताज़िया क्या होता है?', titleUr: 'تعزیہ کیا ہوتا ہے؟', section: 'Eid & Special Occasions', sectionHi: 'ईद और ख़ास अवसर', sectionUr: 'عید اور خاص مواقع', iconKey: 'mosque' }
    ]
  },
  {
    title: 'Historical & Prophet Stories',
    titleHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ',
    titleUr: 'تاریخی اور انبیاء کے واقعات',
    items: [
      { id: 'allah-rehmat-waqia', title: 'Incident of Allah’s Mercy', titleHi: 'अल्लाह की रहमत का वाक़िया', titleUr: 'اللہ کی رحمت کا واقعہ', section: 'Historical & Prophet Stories', sectionHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ', sectionUr: 'تاریخی اور انبیاء کے واقعات', iconKey: 'heart' },
      { id: 'qayamat-kab-aayegi', title: 'When Will Qayamat Come?', titleHi: 'क़यामत कब आएगी?', titleUr: 'قیامت کب آئے گی؟', section: 'Historical & Prophet Stories', sectionHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ', sectionUr: 'تاریخی اور انبیاء کے واقعات', iconKey: 'clock' },
      { id: 'history-dead-sea', title: 'History of Dead Sea', titleHi: 'मृत सागर (Dead Sea) का इतिहास', titleUr: 'بحیرہ مردار کی تاریخ', section: 'Historical & Prophet Stories', sectionHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ', sectionUr: 'تاریخی اور انبیاء کے واقعات', iconKey: 'droplets' },
      { id: 'shaikh-abdul-qadir', title: 'Shaikh Abdul Qadir Jeelani (R.A)', titleHi: 'शेख़ अब्दुल क़ादिर जीलानी (र.)', titleUr: 'شیخ عبدالقادر جیلانیؒ', section: 'Historical & Prophet Stories', sectionHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ', sectionUr: 'تاریخی اور انبیاء کے واقعات', iconKey: 'mosque' },
      { id: 'ashab-e-feel', title: 'Story of Ashab-e-Feel', titleHi: 'असहाबे फ़ील का वाक़िया', titleUr: 'اصحاب فیل کا واقعہ', section: 'Historical & Prophet Stories', sectionHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ', sectionUr: 'تاریخی اور انبیاء کے واقعات', iconKey: 'shield' },
      { id: 'seeratun-nabi-series', title: 'Seeratun Nabi Series', titleHi: 'सीरतुन नबी सीरीज़', titleUr: 'سیرت النبی سیریز', section: 'Historical & Prophet Stories', sectionHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ', sectionUr: 'تاریخی اور انبیاء کے واقعات', iconKey: 'book' },
      { id: 'chand-do-tukdo-hadith', title: 'Did the Moon Split in Two?', titleHi: 'क्या चाँद दो टुकड़ों में बंटा था?', titleUr: 'کیا چاند دو ٹکڑے ہوا تھا؟', section: 'Historical & Prophet Stories', sectionHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ', sectionUr: 'تاریخی اور انبیاء کے واقعات', iconKey: 'moonstar' },
      { id: 'kunde-ki-niyaz', title: 'Reality of Kunde ki Niyaz', titleHi: 'कुंडे की नियाज़ की हक़ीक़त', titleUr: 'کونڈے کی نیاز کی حقیقت', section: 'Historical & Prophet Stories', sectionHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ', sectionUr: 'تاریخی اور انبیاء کے واقعات', iconKey: 'help' },
      { id: 'dajjal-ki-haqeeqat', title: 'Reality of Dajjal', titleHi: 'दज्जाल की हक़ीक़त', titleUr: 'دجال کی حقیقت', section: 'Historical & Prophet Stories', sectionHi: 'ऐतिहासिक और पैग़म्बरों की कहानियाँ', sectionUr: 'تاریخی اور انبیاء کے واقعات', iconKey: 'flame' }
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
  if (/safar|सफर|सफ़र|سفر/i.test(s)) return 'safar-dua';
  if (/azan|अज़ान|अजान|اذان/i.test(s)) return 'azan-dua';
  if (/namaz|नमाज़|नमाज|نماز/i.test(s)) return 'namaz-tarika';
  if (/darood|दुरूद|दरूद|درود/i.test(s)) return 'darood-sharif';
  if (/kalma|कलिमा|कलमा|کلمہ/i.test(s)) return 'kalma-hindi';
  if (/sajda|सजदा|सज्दा|سجدہ/i.test(s)) return 'sajde-dua';
  if (/nazar|नज़र|नजर|نظر/i.test(s)) return 'nazar-dua';
  if (/dard|दर्द|درد/i.test(s)) return 'dard-dua';
  if (/bechain|बेचैनी|بے چینی/i.test(s)) return 'bechaini-dua';
  if (/qayamat|क़यामत|कयामत|قیامت/i.test(s)) return 'qayamat-kab-aayegi';
  if (/dajjal|दज्जाल|دجال/i.test(s)) return 'dajjal-ki-haqeeqat';
  if (/quran|क़ुरआन|कुरान|قرآن/i.test(s)) return 'quran-taruf';
  if (/nikah|निकाह|نکاح/i.test(s)) return 'nikah-masail';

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
      : /dua|दुआ|सफर|सजदा|अज़ान|नमाज़|नमाज|दुरूद|दरूद|कलमा|دعا|نماز/i.test(s) ? 'dua'
      : /hadees|हदीस|बुखारी|मुस्लिम|حدیث/i.test(s) ? 'hadees'
      : /quote|बात|अक़वाल|नसीहत|اقوال/i.test(s) ? 'quote' : 'story';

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
    category: /prophet|nabi|नबी|सहाबा|sahaba|نبی|صحابہ/i.test(s) ? 'Prophets' : 'Moral Hikmah'
  };
}

const DEFAULT_LEGAL: Record<
  string,
  { title: string; titleHi: string; titleUr: string; content: string; contentHi: string; contentUr: string }
> = {
  'about-us': {
    title: 'About Us',
    titleHi: 'हमारे बारे में',
    titleUr: 'ہمارے بارے میں',
    content: 'Authentic Islamic stories, duas, hadees, and reflections available in Hindi, English, and Urdu.',
    contentHi: 'हिन्दी, अंग्रेज़ी और उर्दू में उपलब्ध प्रामाणिक इस्लामी कहानियाँ, दुआएँ, हदीस और सीख।',
    contentUr: 'ہندی، انگریزی اور اردو میں دستیاب مستند اسلامی کہانیاں، دعائیں، احادیث اور پیغامات۔'
  },
  'contact-us': {
    title: 'Contact Us',
    titleHi: 'संपर्क करें',
    titleUr: 'رابطہ کریں',
    content: 'Email: editorial@islamicstories.example',
    contentHi: 'ईमेल: editorial@islamicstories.example',
    contentUr: 'ای میل: editorial@islamicstories.example'
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    titleHi: 'गोपनीयता नीति',
    titleUr: 'پرائیویسی پالیسی',
    content: 'Bookmarks, language/theme preferences, and local edits are stored in your browser.',
    contentHi: 'बुकमार्क, भाषा/थीम सेटिंग्स और स्थानीय बदलाव आपके ब्राउज़र में सहेजे जाते हैं।',
    contentUr: 'بک مارکس، زبان/تھیم کی ترتیبات اور مقامی تبدیلیاں آپ کے براؤزر میں محفوظ رہتی ہیں۔'
  },
  'terms-and-conditions': {
    title: 'Terms and Conditions',
    titleHi: 'नियम और शर्तें',
    titleUr: 'شرائط و ضوابط',
    content: 'For personal, spiritual, and educational reading.',
    contentHi: 'व्यक्तिगत, आध्यात्मिक और शैक्षिक पठन के लिए।',
    contentUr: 'ذاتی، روحانی اور تعلیمی مطالعے کے لیے۔'
  },
  'disclaimer': {
    title: 'Disclaimer',
    titleHi: 'अस्वीकरण',
    titleUr: 'اعلانِ دستبرداری',
    content: 'Consult qualified scholars for specific religious rulings and fatwas.',
    contentHi: 'विशिष्ट धार्मिक मसलों और फ़तवों के लिए योग्य आलिमों से परामर्श करें।',
    contentUr: 'مخصوص شرعی مسائل اور فتاویٰ کے لیے مستند علماء سے رجوع کریں۔'
  }
};

function detectSourceLang(text: string): SiteLang {
  if (/[\u0600-\u06FF]/u.test(text) && !/[\u0900-\u097F]/u.test(text)) return 'ur';
  if (/[\u0900-\u097F]/u.test(text)) return 'hi';
  return 'en';
}

async function translateDynamicText(text: string, targetLang: SiteLang): Promise<string> {
  const clean = text.trim();
  if (!clean) return text;
  if (detectSourceLang(clean) === targetLang) return text;

  // Lambe text ko chunks mein baant kar translate karein
  const paragraphs = clean.split(/\n+/);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const p of paragraphs) {
    if ((currentChunk + '\n\n' + p).length > 900) {
      if (currentChunk) chunks.push(currentChunk);
      currentChunk = p;
    } else {
      currentChunk = currentChunk ? `${currentChunk}\n\n${p}` : p;
    }
  }
  if (currentChunk) chunks.push(currentChunk);

  const translatedChunks = await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const endpoint = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(chunk)}`;
        const res = await fetch(endpoint);
        if (!res.ok) return chunk;
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          return data[0].map((part: unknown) => (Array.isArray(part) ? String(part[0] || '') : '')).join('');
        }
        return chunk;
      } catch {
        return chunk;
      }
    })
  );

  return translatedChunks.join('\n\n');
}

export default function App() {
  const [siteLang, setSiteLang] = useState<SiteLang>(() => {
    const saved = localStorage.getItem(SITE_LANG_STORAGE_KEY);
    if (saved === 'hi' || saved === 'en' || saved === 'ur') return saved;
    return 'hi';
  });

  const t = (enText: string, hiText: string, urText?: string) => {
    if (siteLang === 'hi') return hiText;
    if (siteLang === 'ur') return urText || enText;
    return enText;
  };

  const [dark, setDark] = useState(() => localStorage.getItem('is_dark') === 'true');
  const [view, setView] = useState<'home' | 'topic' | 'story' | 'legal' | 'admin'>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTopic, setActiveTopic] = useState<GridTile | null>(null);

  // Dynamic translation cache for any story or topic card in Hindi / English / Urdu
  const [transCache, setTransCache] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem(TRANS_CACHE_STORAGE_KEY) || '{}'); } catch { return {}; }
  });
  const [translatingActive, setTranslatingActive] = useState(false);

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
  const [legalMap, setLegalMap] = useState<
    Record<string, { title: string; titleHi?: string; titleUr?: string; content: string; contentHi?: string; contentUr?: string }>
  >(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('is_legal') || '{}');
      return { ...DEFAULT_LEGAL, ...parsed };
    } catch {
      return DEFAULT_LEGAL;
    }
  });

  const [adminUnlocked, setAdminUnlocked] = useState(() => sessionStorage.getItem('is_admin') === '1');
  const [passInput, setPassInput] = useState('');
  const [adminTab, setAdminTab] = useState<'publish' | 'stories' | 'topics' | 'legal'>('publish');
  const [editStoryId, setEditStoryId] = useState<string | null>(null);
  const [postType, setPostType] = useState<PostType>('auto');
  const [publishTargetBox, setPublishTargetBox] = useState<string>('auto-box');
  const [title, setTitle] = useState('');
  const [titleHiInput, setTitleHiInput] = useState('');
  const [titleUrInput, setTitleUrInput] = useState('');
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

  useEffect(() => {
    localStorage.setItem(SITE_LANG_STORAGE_KEY, siteLang);
    document.documentElement.lang = siteLang;
    document.documentElement.dir = siteLang === 'ur' ? 'rtl' : 'ltr';
  }, [siteLang]);

  useEffect(() => { localStorage.setItem('is_dark', String(dark)); }, [dark]);
  useEffect(() => { localStorage.setItem('is_topics', JSON.stringify(topicMap)); }, [topicMap]);
  useEffect(() => { localStorage.setItem('is_stories', JSON.stringify(stories)); }, [stories]);
  useEffect(() => { localStorage.setItem('is_saved', JSON.stringify(bookmarks)); }, [bookmarks]);
  useEffect(() => { localStorage.setItem('is_legal', JSON.stringify(legalMap)); }, [legalMap]);
  useEffect(() => {
    try { localStorage.setItem(TRANS_CACHE_STORAGE_KEY, JSON.stringify(transCache)); } catch {}
  }, [transCache]);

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

  const ensureTranslated = async (cacheKey: string, sourceText: string) => {
    if (!sourceText.trim()) return;
    if (detectSourceLang(sourceText) === siteLang) return;
    const fullKey = `${siteLang}:${cacheKey}`;
    if (transCache[fullKey]) return;

    setTranslatingActive(true);
    try {
      const result = await translateDynamicText(sourceText, siteLang);
      setTransCache((prev) => ({ ...prev, [fullKey]: result }));
    } finally {
      setTranslatingActive(false);
    }
  };

  // Auto-translate active story or active topic cards when user switches Hindi / English / Urdu
  useEffect(() => {
    if (view === 'story' && currentStory) {
      const baseTitle = siteLang === 'hi' && currentStory.titleHi ? currentStory.titleHi : siteLang === 'ur' && currentStory.titleUr ? currentStory.titleUr : currentStory.title;
      const baseExcerpt = siteLang === 'hi' && currentStory.excerptHi ? currentStory.excerptHi : siteLang === 'ur' && currentStory.excerptUr ? currentStory.excerptUr : currentStory.excerpt;
      const baseContent = siteLang === 'hi' && currentStory.contentHi ? currentStory.contentHi : siteLang === 'ur' && currentStory.contentUr ? currentStory.contentUr : currentStory.content;

      ensureTranslated(`st-title-${currentStory.id}`, baseTitle);
      ensureTranslated(`st-excerpt-${currentStory.id}`, baseExcerpt);
      ensureTranslated(`st-content-${currentStory.id}`, baseContent);
    }

    if (view === 'topic' && activeTopic) {
      const cards = topicMap[activeTopic.id] || defaultCards(activeTopic);
      cards.forEach((c) => {
        const baseBody =
          siteLang === 'ur' && c.bodyUrdu
            ? c.bodyUrdu
            : siteLang === 'hi'
            ? c.bodyHindi
            : (c.bodyRoman || c.bodyHindi);
        ensureTranslated(`card-heading-${c.id}`, c.heading);
        ensureTranslated(`card-body-${c.id}`, baseBody);
        ensureTranslated(`card-ref-${c.id}`, c.reference);
      });
    }
  }, [siteLang, view, currentStory, activeTopic, topicMap]);

  const getTranslated = (cacheKey: string, fallbackText: string) => {
    if (detectSourceLang(fallbackText) === siteLang) return fallbackText;
    return transCache[`${siteLang}:${cacheKey}`] || fallbackText;
  };

  const syncToKV = async (
    nextTopics: Record<string, TopicCard[]>,
    nextStories: StoryItem[],
    nextLegal: Record<string, { title: string; titleHi?: string; titleUr?: string; content: string; contentHi?: string; contentUr?: string }>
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

  const goHome = () => {
    setView('home'); setActiveTopic(null); setSavedOnly(false); setCategory('All'); setSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTopic = (item: GridTile) => {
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
      setIslamicAnswer(t('Please enter your Islamic question first.', 'पहले अपना इस्लामी सवाल लिखें।', 'براہ کرم پہلے اپنا اسلامی سوال لکھیں۔'));
      return;
    }

    const nextUsed = Math.min(usedIslamicQuestions + 1, MAX_ISLAMIC_QUESTIONS);
    setUsedIslamicQuestions(nextUsed);
    try {
      localStorage.setItem(ISLAMIC_Q_STORAGE_KEY, String(nextUsed));
    } catch {}

    setIslamicLoading(true);
    setIslamicAnswer(t('Preparing your answer...', 'जवाब तैयार हो रहा है...', 'جواب تیار ہو رہا ہے...'));

    try {
      const res = await fetch(WORKER_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: cleanQ, language: siteLang })
      });
      const data = await res.json();
      if (!res.ok) {
        setIslamicAnswer(data.error || t('Could not fetch answer, please try again later.', 'जवाब लाने में समस्या आई, कृपया बाद में कोशिश करें।', 'جواب لانے میں دشواری ہوئی، بعد میں کوشش کریں۔'));
      } else {
        setIslamicAnswer(data.answer || t('No answer available.', 'जवाब उपलब्ध नहीं हो सका।', 'جواب دستیاب نہیں ہو سکا۔'));
      }
      setIslamicQuestion('');
    } catch {
      setIslamicAnswer(t('Network error occurred. Please try again later.', 'नेटवर्क त्रुटि आई। कृपया बाद में कोशिश करें।', 'نیٹ ورک خرابی پیش آئی۔ بعد میں کوشش کریں۔'));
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
    if (!title.trim() || !content.trim()) {
      return notify(false, t('Enter title and content', 'शीर्षक और सामग्री लिखें', 'عنوان اور مواد لکھیں'));
    }
    const route = autoRoutePost(title, content, postType, publishTargetBox);

    if (!editStoryId && route.isTopic && route.topicId) {
      const targetTile = allTiles.find((x) => x.id === route.topicId) || allTiles[0];
      const card: TopicCard = {
        id: `${targetTile.id}-${Date.now()}`,
        subLabel: siteLang === 'hi' ? `${targetTile.sectionHi} • ${targetTile.titleHi}` : siteLang === 'ur' ? `${targetTile.sectionUr} • ${targetTile.titleUr}` : `${targetTile.section} • ${targetTile.title}`,
        heading: title.trim(),
        narrator: excerpt.trim() || t('Published via Admin', 'एडमिन द्वारा प्रकाशित', 'ایڈمن کے ذریعے شائع شدہ'),
        bodyHindi: content.trim(),
        bodyRoman: content.trim(),
        bodyUrdu: content.trim(),
        reference: refInput.trim() || t('Published', 'प्रकाशित', 'شائع شدہ')
      };
      const nextTopics = { ...topicMap, [targetTile.id]: [card, ...(topicMap[targetTile.id] || defaultCards(targetTile))] };
      setTopicMap(nextTopics);
      if (targetTile.id === selTopic.id) setDraftCards(nextTopics[targetTile.id]);
      const ok = await syncToKV(nextTopics, stories, legalMap);
      setTitle(''); setTitleHiInput(''); setTitleUrInput(''); setExcerpt(''); setContent(''); setRefInput(''); setImgInput('');
      notify(ok, ok ? t('Published to KV', 'KV पर प्रकाशित हो गया', 'KV پر شائع ہو گیا') : t('Saved locally', 'स्थानीय रूप से सहेजा गया', 'مقامی طور پر محفوظ ہو گیا'));
      setActiveTopic(targetTile); setView('topic');
      return;
    }

    const words = content.trim().split(/\s+/).length;
    const item: StoryItem = {
      id: editStoryId || `st-${Date.now()}`,
      title: title.trim(),
      titleHi: titleHiInput.trim() || undefined,
      titleUr: titleUrInput.trim() || undefined,
      category: postType === 'auto' ? route.category : catInput,
      excerpt: excerpt.trim() || content.trim().slice(0, 140) + '...',
      content: content.trim(),
      readTime: siteLang === 'hi' ? `${Math.max(1, Math.ceil(words / 180))} मिनट में पढ़ें` : siteLang === 'ur' ? `${Math.max(1, Math.ceil(words / 180))} منٹ میں پڑھیں` : `${Math.max(1, Math.ceil(words / 180))} min read`,
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'published',
      imageUrl: imgInput || undefined
    };
    const nextStories = editStoryId
      ? stories.map((x) => (x.id === editStoryId ? item : x))
      : [item, ...stories];
    setStories(nextStories);
    const ok = await syncToKV(topicMap, nextStories, legalMap);
    setEditStoryId(null); setTitle(''); setTitleHiInput(''); setTitleUrInput(''); setExcerpt(''); setContent(''); setRefInput(''); setImgInput('');
    notify(ok, ok ? t('Published to KV', 'KV पर प्रकाशित हुआ', 'KV پر شائع ہوا') : t('Saved locally', 'स्थानीय रूप से सहेजा गया', 'مقامی طور پر محفوظ ہوا'));
  };

  const getCategoryLabel = (cat: string) => {
    const item = CATEGORY_LABELS[cat];
    if (!item) return cat;
    if (siteLang === 'hi') return item.hi;
    if (siteLang === 'ur') return item.ur;
    return item.en;
  };

  const getTileTitle = (tile: GridTile) => {
    if (siteLang === 'hi') return tile.titleHi;
    if (siteLang === 'ur') return tile.titleUr;
    return tile.title;
  };

  const getSectionTitle = (sec: { title: string; titleHi: string; titleUr: string }) => {
    if (siteLang === 'hi') return sec.titleHi;
    if (siteLang === 'ur') return sec.titleUr;
    return sec.title;
  };

  const getStoryTitle = (st: StoryItem) => {
    const raw = siteLang === 'hi' && st.titleHi ? st.titleHi : siteLang === 'ur' && st.titleUr ? st.titleUr : st.title;
    return getTranslated(`st-title-${st.id}`, raw);
  };

  const getStoryExcerpt = (st: StoryItem) => {
    const raw = siteLang === 'hi' && st.excerptHi ? st.excerptHi : siteLang === 'ur' && st.excerptUr ? st.excerptUr : st.excerpt;
    return getTranslated(`st-excerpt-${st.id}`, raw);
  };

  const getStoryContent = (st: StoryItem) => {
    const raw = siteLang === 'hi' && st.contentHi ? st.contentHi : siteLang === 'ur' && st.contentUr ? st.contentUr : st.content;
    return getTranslated(`st-content-${st.id}`, raw);
  };

  const q = search.trim().toLowerCase();
  const visibleSections = GRID_SECTIONS.map((sec) => ({
    ...sec,
    items: q
      ? sec.items.filter(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            i.titleHi.toLowerCase().includes(q) ||
            i.titleUr.toLowerCase().includes(q) ||
            i.section.toLowerCase().includes(q) ||
            i.sectionHi.toLowerCase().includes(q) ||
            i.sectionUr.toLowerCase().includes(q)
        )
      : sec.items
  })).filter((s) => s.items.length > 0);

  const visibleStories = stories.filter((s) => {
    if (savedOnly && !bookmarks.includes(s.id)) return false;
    if (category !== 'All' && s.category !== category) return false;
    if (q) {
      const hay = `${s.title} ${s.titleHi || ''} ${s.titleUr || ''} ${s.excerpt} ${s.excerptHi || ''} ${s.excerptUr || ''}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  const currentLegal = legalMap[legalSlug] || DEFAULT_LEGAL['about-us'];
  const displayedLegalTitle =
    siteLang === 'hi' && currentLegal.titleHi
      ? currentLegal.titleHi
      : siteLang === 'ur' && currentLegal.titleUr
      ? currentLegal.titleUr
      : currentLegal.title;
  const displayedLegalContent =
    siteLang === 'hi' && currentLegal.contentHi
      ? currentLegal.contentHi
      : siteLang === 'ur' && currentLegal.contentUr
      ? currentLegal.contentUr
      : currentLegal.content;

  return (
    <div className={`min-h-screen flex flex-col ${dark ? 'bg-[#121413] text-stone-100' : 'bg-[#FAF8F5] text-stone-900'}`}>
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
                <p className="text-[11px] text-stone-500">
                  {t('Quran • Hadees • Duas • Stories', 'क़ुरआन • हदीस • दुआएँ • कहानियाँ', 'قرآن • حدیث • دعائیں • کہانیاں')}
                </p>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-1.5 mb-4">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setSiteLang(opt.code)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold border ${siteLang === opt.code ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'border-stone-300 dark:border-stone-700'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {MENU_GROUPS.map((g) => (
                <div key={g.heading}>
                  <p className="text-xs font-bold text-[#B47B2B] mb-2">
                    {siteLang === 'hi' ? g.headingHi : siteLang === 'ur' ? g.headingUr : g.heading}
                  </p>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs">
                    {g.links.map((lk) => (
                      <button
                        key={lk.label}
                        type="button"
                        onClick={() => {
                          if (lk.topicId) {
                            const found = allTiles.find((item) => item.id === lk.topicId);
                            if (found) openTopic(found);
                          } else {
                            setCategory(lk.category || 'All'); setView('home'); setDrawerOpen(false);
                          }
                        }}
                        className="text-left py-1 hover:text-[#EA580C] truncate"
                      >
                        {siteLang === 'hi' ? lk.labelHi : siteLang === 'ur' ? lk.labelUr : lk.label}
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
            <div className="inline-flex rounded-lg border border-stone-200 dark:border-stone-700 overflow-hidden shrink-0">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setSiteLang(opt.code)}
                  className={`px-2 py-1.5 text-xs font-semibold transition ${siteLang === opt.code ? 'bg-[#14532D] text-white' : dark ? 'bg-stone-900 text-stone-300' : 'bg-white text-stone-700'}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button type="button" onClick={goHome} className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 shrink-0" title={t('Home', 'होम', 'ہوم')}>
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
                placeholder={t('Search duas, hadees, stories...', 'दुआएँ, हदीस, कहानियाँ खोजें...', 'دعائیں، احادیث، کہانیاں تلاش کریں...')}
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
                    <h2 className="font-serif font-bold text-base sm:text-lg">
                      {t('Noor-e-Islam AI Assistant', 'नूर-ए-इस्लाम एआई असिस्टेंट', 'نورِ اسلام اے آئی اسسٹنٹ')}
                    </h2>
                  </div>
                  <span className="text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800">
                    Only 2 Islamic question limit
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mb-2">
                  {t(
                    'Ask questions about Quran, Hadith, Namaz, Dua, and Islamic teachings. ',
                    'क़ुरआन, हदीस, नमाज़, दुआ और इस्लामी शिक्षाओं से जुड़े सवाल पूछें। ',
                    'قرآن، حدیث، نماز، دعا اور اسلامی تعلیمات سے متعلق سوالات پوچھیں۔ '
                  )}
                  <strong>Only 2 Islamic question limit</strong>{' '}
                  {t('applies.', 'लागू है।', 'نافذ ہے۔')}
                </p>

                <p className={`text-xs font-semibold mb-3 ${isIslamicLimitReached ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {isIslamicLimitReached
                    ? t(
                        `Limit reached — Only 2 Islamic question limit reached (${remainingIslamicQuestions}/${MAX_ISLAMIC_QUESTIONS} left)`,
                        `सीमा समाप्त — Only 2 Islamic question limit reached (${remainingIslamicQuestions}/${MAX_ISLAMIC_QUESTIONS} शेष)`,
                        `حد ختم — Only 2 Islamic question limit reached (${remainingIslamicQuestions}/${MAX_ISLAMIC_QUESTIONS} باقی)`
                      )
                    : t(
                        `Remaining questions: ${remainingIslamicQuestions}/${MAX_ISLAMIC_QUESTIONS} • Only 2 Islamic question limit`,
                        `बाकी सवाल: ${remainingIslamicQuestions}/${MAX_ISLAMIC_QUESTIONS} • Only 2 Islamic question limit`,
                        `باقی سوالات: ${remainingIslamicQuestions}/${MAX_ISLAMIC_QUESTIONS} • Only 2 Islamic question limit`
                      )}
                </p>

                <form onSubmit={handleAskIslamicAI} className="space-y-3">
                  <textarea
                    rows={2}
                    value={islamicQuestion}
                    disabled={isIslamicLimitReached || islamicLoading}
                    onChange={(e) => setIslamicQuestion(e.target.value)}
                    placeholder={
                      isIslamicLimitReached
                        ? t('Only 2 Islamic question limit has been reached.', 'Only 2 Islamic question limit समाप्त हो चुकी है।', 'Only 2 Islamic question limit مکمل ہو چکی ہے۔')
                        : t('Write your Islamic question here...', 'अपना इस्लामी सवाल यहाँ लिखें...', 'اپنا اسلامی سوال یہاں لکھیں...')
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
                          ? t('Limit Reached (Only 2 Islamic question limit)', 'सीमा समाप्त (Only 2 Islamic question limit)', 'حد ختم (Only 2 Islamic question limit)')
                          : islamicLoading
                          ? t('Getting answer...', 'जवाब आ रहा है...', 'جواب آ رہا ہے...')
                          : t('Ask Question', 'सवाल पूछें', 'سوال پوچھیں')}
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
                      <span>{getSectionTitle(sec)}</span>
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
                          <span className="text-[11px] sm:text-xs font-medium leading-tight line-clamp-2">
                            {getTileTitle(tile)}
                          </span>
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
                  {getCategoryLabel(c)}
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
                    {st.imageUrl && <img src={st.imageUrl} alt={getStoryTitle(st)} className="w-full h-36 object-cover rounded-xl mb-3" />}
                    <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 mb-2">
                      {getCategoryLabel(st.category)}
                    </span>
                    <h3 className="font-serif font-bold text-lg mb-1.5">{getStoryTitle(st)}</h3>
                    <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 line-clamp-3 mb-4">{getStoryExcerpt(st)}</p>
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
                <ArrowLeft className="w-4 h-4" /><span>{t('Back', 'वापस', 'واپس')}</span>
              </button>
              <div className="flex gap-1.5">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setSiteLang(opt.code)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${siteLang === opt.code ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'bg-white dark:bg-stone-900 border-stone-300 dark:border-stone-700'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 mb-5">
              <h1 className="font-serif text-2xl sm:text-3xl font-bold">{getTileTitle(activeTopic)}</h1>
              {translatingActive && (
                <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                  {t('Translating...', 'अनुवाद हो रहा है...', 'ترجمہ ہو رہا ہے...')}
                </span>
              )}
            </div>

            <div className="space-y-5">
              {(topicMap[activeTopic.id] || defaultCards(activeTopic)).length === 0 ? (
                <div className={`rounded-2xl p-6 border text-center text-sm text-stone-500 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                  {t('No posts in this box yet. Publish from Admin.', 'इस बॉक्स में अभी कोई पोस्ट नहीं है। एडमिन से प्रकाशित करें।', 'اس باکس میں ابھی کوئی پوسٹ نہیں ہے۔ ایڈمن سے شائع کریں۔')}
                </div>
              ) : (
                (topicMap[activeTopic.id] || defaultCards(activeTopic)).map((c) => {
                  const baseBody =
                    siteLang === 'ur' && c.bodyUrdu
                      ? c.bodyUrdu
                      : siteLang === 'hi'
                      ? c.bodyHindi
                      : (c.bodyRoman || c.bodyHindi);
                  return (
                    <div key={c.id}>
                      <p className="text-xs font-semibold text-stone-500 mb-2">● {c.subLabel}</p>
                      <div className={`rounded-2xl p-5 sm:p-6 border ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                        <h2 className="font-bold text-lg mb-1">{getTranslated(`card-heading-${c.id}`, c.heading)}</h2>
                        <p className="text-xs text-stone-500 mb-3">{c.narrator}</p>
                        <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line mb-4">
                          {getTranslated(`card-body-${c.id}`, baseBody)}
                        </p>
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] dark:text-amber-300">
                          <span className="w-2 h-2 bg-[#991B1B] dark:bg-amber-300 inline-block" />
                          <span>{getTranslated(`card-ref-${c.id}`, c.reference)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {view === 'story' && currentStory && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-2 mb-5 flex-wrap">
              <button type="button" onClick={goHome} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900">
                <ArrowLeft className="w-4 h-4" /><span>{t('Back', 'वापस', 'واپس')}</span>
              </button>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="inline-flex rounded-lg border border-stone-200 dark:border-stone-700 overflow-hidden">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setSiteLang(opt.code)}
                      className={`px-2.5 py-1.5 text-xs font-semibold ${siteLang === opt.code ? 'bg-[#14532D] text-white' : dark ? 'bg-stone-900 text-stone-300' : 'bg-white text-stone-700'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => navigator.share?.({ title: getStoryTitle(currentStory), text: getStoryExcerpt(currentStory), url: location.href }).catch(() => {})}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900"
                >
                  <Share2 className="w-4 h-4" /><span>{t('Share', 'शेयर करें', 'شیئر کریں')}</span>
                </button>
              </div>
            </div>
            <article className={`rounded-2xl p-6 sm:p-8 border ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  {getCategoryLabel(currentStory.category)}
                </span>
                {translatingActive && (
                  <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                    {t('Translating story...', 'कहानी का अनुवाद हो रहा है...', 'کہانی کا ترجمہ ہو رہا ہے...')}
                  </span>
                )}
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold mt-3 mb-4">{getStoryTitle(currentStory)}</h1>
              {currentStory.imageUrl && <img src={currentStory.imageUrl} alt={getStoryTitle(currentStory)} className="w-full max-h-80 object-cover rounded-xl mb-5" />}
              <div className="space-y-4 text-sm sm:text-base leading-relaxed whitespace-pre-line">{getStoryContent(currentStory)}</div>
            </article>
          </div>
        )}

        {view === 'legal' && (
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-2 mb-5 flex-wrap">
              <button type="button" onClick={goHome} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900">
                <ArrowLeft className="w-4 h-4" /><span>{t('Back', 'वापस', 'واپس')}</span>
              </button>
              <div className="inline-flex rounded-lg border border-stone-200 dark:border-stone-700 overflow-hidden">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setSiteLang(opt.code)}
                    className={`px-2.5 py-1.5 text-xs font-semibold ${siteLang === opt.code ? 'bg-[#14532D] text-white' : dark ? 'bg-stone-900 text-stone-300' : 'bg-white text-stone-700'}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className={`rounded-2xl p-6 sm:p-8 border ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
              <h1 className="font-serif text-2xl font-bold mb-4">{displayedLegalTitle}</h1>
              <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line">{displayedLegalContent}</p>
            </div>
          </div>
        )}

        {view === 'admin' && (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-5">
              <button type="button" onClick={goHome} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900">
                <ArrowLeft className="w-4 h-4" /><span>{t('Home', 'होम', 'ہوم')}</span>
              </button>
              {adminUnlocked && (
                <button type="button" onClick={() => { setAdminUnlocked(false); sessionStorage.removeItem('is_admin'); setView('home'); }} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-red-300 text-red-600">
                  <LogOut className="w-4 h-4" /><span>{t('Lock', 'लॉक', 'لاک')}</span>
                </button>
              )}
            </div>

            {!adminUnlocked ? (
              <form onSubmit={(e) => { e.preventDefault(); if (passInput.length >= 4) { setAdminUnlocked(true); sessionStorage.setItem('is_admin', '1'); setPassInput(''); } else notify(false, t('Enter password', 'पासवर्ड डालें', 'پاس ورڈ درج کریں')); }} className={`max-w-sm mx-auto rounded-2xl p-6 border space-y-4 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                <div className="flex items-center gap-2 font-serif font-bold text-xl"><Shield className="w-5 h-5 text-[#14532D]" /><span>{t('Admin Login', 'एडमिन लॉगिन', 'ایڈمن لاگ ان')}</span></div>
                <input type="password" value={passInput} onChange={(e) => setPassInput(e.target.value)} placeholder={t('Admin password', 'एडमिन पासवर्ड', 'ایڈمن پاس ورڈ')} className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white">{t('Unlock', 'अनलॉक', 'ان لاک')}</button>
              </form>
            ) : (
              <div>
                <div className="flex gap-2 mb-5 flex-wrap">
                  {(['publish', 'stories', 'topics', 'legal'] as const).map((tabKey) => (
                    <button key={tabKey} type="button" onClick={() => setAdminTab(tabKey)} className={`px-4 py-2 rounded-xl text-xs font-semibold border capitalize ${adminTab === tabKey ? 'bg-[#14532D] text-white border-[#14532D]' : dark ? 'bg-stone-900 border-stone-800' : 'bg-white border-stone-200'}`}>
                      {tabKey === 'publish'
                        ? t('Auto Publish', 'ऑटो पब्लिश', 'آٹو پبلش')
                        : tabKey === 'stories'
                        ? `${t('Stories', 'कहानियाँ', 'کہانیاں')} (${stories.length})`
                        : tabKey === 'topics'
                        ? t('Topics & Duas', 'विषय और दुआएँ', 'موضوعات اور دعائیں')
                        : t('Policies', 'नीतियाँ', 'پالیسیاں')}
                    </button>
                  ))}
                </div>

                {adminTab === 'publish' && (
                  <form onSubmit={handlePublish} className={`rounded-2xl p-6 border space-y-4 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                    <h2 className="font-serif text-xl font-bold">{t('Publish Content', 'सामग्री प्रकाशित करें', 'مواد شائع کریں')}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={publishTargetBox}
                        onChange={(e) => setPublishTargetBox(e.target.value)}
                        className={`px-3 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                      >
                        <option value="auto-box">{t('Auto Detect Box', 'ऑटो बॉक्स चुनें', 'آٹو باکس منتخب کریں')}</option>
                        {GRID_SECTIONS.map((sec) => (
                          <optgroup key={sec.title} label={getSectionTitle(sec)}>
                            {sec.items.map((it) => <option key={it.id} value={it.id}>{getTileTitle(it)}</option>)}
                          </optgroup>
                        ))}
                      </select>
                      <select
                        value={postType}
                        onChange={(e) => setPostType(e.target.value as PostType)}
                        className={`px-3 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                      >
                        <option value="auto">{t('Auto Detect', 'ऑटो पहचान', 'آٹو شناخت')}</option>
                        <option value="dua">{t('Dua', 'दुआ', 'دعا')}</option>
                        <option value="hadees">{t('Hadees', 'हदीस', 'حدیث')}</option>
                        <option value="quote">{t('Quote', 'अक़वाल', 'اقوال')}</option>
                        <option value="story">{t('Story', 'कहानी', 'کہانی')}</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={catInput}
                        onChange={(e) => setCatInput(e.target.value)}
                        className={`px-3 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                      >
                        {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                          <option key={c} value={c}>{getCategoryLabel(c)}</option>
                        ))}
                      </select>
                      <input value={refInput} onChange={(e) => setRefInput(e.target.value)} placeholder={t('Reference (e.g. Bukhari)', 'हवाला (जैसे बुख़ारी)', 'حوالہ (مثلاً بخاری)')} className="px-3 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    </div>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('Title / Heading (Any Language)', 'शीर्षक (किसी भी भाषा में)', 'عنوان (کسی بھی زبان میں)')} className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <div className="flex gap-2 flex-col sm:flex-row">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 cursor-pointer shrink-0">
                        <ImagePlus className="w-4 h-4" /><span>{t('Photo', 'फ़ोटो', 'تصویر')}</span><input type="file" accept="image/*" onChange={onImagePick} className="hidden" />
                      </label>
                      <input value={imgInput} onChange={(e) => setImgInput(e.target.value)} placeholder={t('Image URL (optional)', 'इमेज URL (वैकल्पिक)', 'تصویر کا URL (اختیاری)')} className="flex-1 px-3.5 py-2 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    </div>
                    <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder={t('Short summary (optional)', 'संक्षिप्त विवरण (वैकल्पिक)', 'مختصر خلاصہ (اختیاری)')} className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <textarea rows={8} value={content} onChange={(e) => setContent(e.target.value)} placeholder={t('Write story, dua, hadees, or quote in Hindi or English...', 'कहानी, दुआ, हदीस या अक़वाल हिन्दी या अंग्रेज़ी में लिखें...', 'کہانی، دعا، حدیث یا قول ہندی یا انگریزی میں لکھیں...')} className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white">
                      <Send className="w-4 h-4" /><span>{editStoryId ? t('Update', 'अपडेट करें', 'اپ ڈیٹ کریں') : t('Publish', 'प्रकाशित करें', 'شائع کریں')}</span>
                    </button>
                  </form>
                )}

                {adminTab === 'stories' && (
                  <div className="space-y-3">
                    {stories.map((s) => (
                      <div key={s.id} className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}>
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            {getCategoryLabel(s.category)}
                          </span>
                          <p className="font-serif font-bold truncate">{getStoryTitle(s)}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditStoryId(s.id);
                              setTitle(s.title);
                              setCatInput(s.category);
                              setExcerpt(s.excerpt);
                              setContent(s.content);
                              setImgInput(s.imageUrl || '');
                              setAdminTab('publish');
                            }}
                            className="p-2 rounded-lg border border-stone-300 dark:border-stone-700"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const nextStories = stories.filter((x) => x.id !== s.id);
                              setStories(nextStories);
                              const ok = await syncToKV(topicMap, nextStories, legalMap);
                              notify(ok, ok ? t('Deleted from KV', 'KV से हटाया गया', 'KV سے حذف ہو گیا') : t('Deleted locally', 'स्थानीय रूप से हटाया गया', 'مقامی طور پر حذف ہو گیا'));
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
                      notify(ok, ok ? t('Saved topic in KV', 'विषय KV पर सहेजा गया', 'موضوع KV پر محفوظ ہو گیا') : t('Saved topic locally', 'विषय स्थानीय रूप से सहेजा गया', 'موضوع مقامی طور پر محفوظ ہو گیا'));
                    }}
                    className={`rounded-2xl p-6 border space-y-5 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}
                  >
                    <select
                      value={selTopicId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setSelTopicId(nextId);
                        const item = allTiles.find((x) => x.id === nextId) || allTiles[0];
                        setDraftCards(topicMap[nextId] || defaultCards(item));
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                    >
                      {GRID_SECTIONS.map((sec) => (
                        <optgroup key={sec.title} label={getSectionTitle(sec)}>
                          {sec.items.map((it) => <option key={it.id} value={it.id}>{getTileTitle(it)}</option>)}
                        </optgroup>
                      ))}
                    </select>

                    {draftCards.map((c, idx) => (
                      <div key={c.id} className="rounded-xl p-4 border border-stone-200 dark:border-stone-800 space-y-3">
                        <input value={c.heading} onChange={(e) => setDraftCards((p) => p.map((x, i) => i === idx ? { ...x, heading: e.target.value } : x))} placeholder="Heading" className="w-full px-3 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                        <textarea rows={3} value={c.bodyHindi} onChange={(e) => setDraftCards((p) => p.map((x, i) => i === idx ? { ...x, bodyHindi: e.target.value } : x))} placeholder="Hindi text" className="w-full px-3 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                        <textarea rows={3} value={c.bodyRoman} onChange={(e) => setDraftCards((p) => p.map((x, i) => i === idx ? { ...x, bodyRoman: e.target.value } : x))} placeholder="English / Roman text" className="w-full px-3 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                        <input value={c.reference} onChange={(e) => setDraftCards((p) => p.map((x, i) => i === idx ? { ...x, reference: e.target.value } : x))} placeholder="Reference" className="w-full px-3 py-2 rounded-lg text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                      </div>
                    ))}

                    <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white">
                      <Save className="w-4 h-4" /><span>{t('Save Topic', 'विषय सहेजें', 'موضوع محفوظ کریں')}</span>
                    </button>
                  </form>
                )}

                {adminTab === 'legal' && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const prev = legalMap[legalSlug] || DEFAULT_LEGAL[legalSlug];
                      const updatedEntry =
                        siteLang === 'hi'
                          ? { ...prev, titleHi: editLegalTitle, contentHi: editLegalBody }
                          : siteLang === 'ur'
                          ? { ...prev, titleUr: editLegalTitle, contentUr: editLegalBody }
                          : { ...prev, title: editLegalTitle, content: editLegalBody };
                      const nextLegal = { ...legalMap, [legalSlug]: updatedEntry };
                      setLegalMap(nextLegal);
                      const ok = await syncToKV(topicMap, stories, nextLegal);
                      notify(ok, ok ? t('Saved policy in KV', 'नीति KV पर सहेजी गई', 'پالیسی KV پر محفوظ ہو گئی') : t('Saved policy locally', 'नीति स्थानीय रूप से सहेजी गई', 'پالیسی مقامی طور پر محفوظ ہو گئی'));
                    }}
                    className={`rounded-2xl p-6 border space-y-4 ${dark ? 'bg-[#171a18] border-stone-800' : 'bg-white border-stone-200'}`}
                  >
                    <select
                      value={legalSlug}
                      onChange={(e) => {
                        const sl = e.target.value;
                        setLegalSlug(sl);
                        const entry = legalMap[sl] || DEFAULT_LEGAL[sl];
                        setEditLegalTitle(siteLang === 'hi' && entry?.titleHi ? entry.titleHi : siteLang === 'ur' && entry?.titleUr ? entry.titleUr : (entry?.title || ''));
                        setEditLegalBody(siteLang === 'hi' && entry?.contentHi ? entry.contentHi : siteLang === 'ur' && entry?.contentUr ? entry.contentUr : (entry?.content || ''));
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 ${dark ? 'bg-stone-900 text-stone-100' : 'bg-white text-stone-900'}`}
                    >
                      {Object.keys(DEFAULT_LEGAL).map((k) => (
                        <option key={k} value={k}>
                          {siteLang === 'hi' ? DEFAULT_LEGAL[k].titleHi : siteLang === 'ur' ? DEFAULT_LEGAL[k].titleUr : DEFAULT_LEGAL[k].title}
                        </option>
                      ))}
                    </select>
                    <input value={editLegalTitle} onChange={(e) => setEditLegalTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <textarea rows={8} value={editLegalBody} onChange={(e) => setEditLegalBody(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-stone-300 dark:border-stone-700 bg-transparent" />
                    <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white">
                      <Save className="w-4 h-4" /><span>{t('Save Policy', 'नीति सहेजें', 'پالیسی محفوظ کریں')}</span>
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
          <span>
            {t('Ummat-e-Nabi — Quran, Hadees, Duas & Stories', 'उम्मत-ए-नबी — क़ुरआन, हदीस, दुआएँ और कहानियाँ', 'امتِ نبی — قرآن، حدیث، دعائیں اور کہانیاں')}
          </span>
          <div className="flex flex-wrap gap-4">
            {Object.keys(DEFAULT_LEGAL).map((sl) => (
              <button
                key={sl}
                type="button"
                onClick={() => {
                  setLegalSlug(sl);
                  const entry = legalMap[sl] || DEFAULT_LEGAL[sl];
                  setEditLegalTitle(siteLang === 'hi' && entry?.titleHi ? entry.titleHi : siteLang === 'ur' && entry?.titleUr ? entry.titleUr : (entry?.title || ''));
                  setEditLegalBody(siteLang === 'hi' && entry?.contentHi ? entry.contentHi : siteLang === 'ur' && entry?.contentUr ? entry.contentUr : (entry?.content || ''));
                  setView('legal');
                }}
                className="hover:underline"
              >
                {siteLang === 'hi' ? DEFAULT_LEGAL[sl].titleHi : siteLang === 'ur' ? DEFAULT_LEGAL[sl].titleUr : DEFAULT_LEGAL[sl].title}
              </button>
            ))}
            <button type="button" onClick={() => setView('admin')} className="font-semibold text-emerald-700 dark:text-emerald-400">
              {t('Admin', 'एडमिन', 'ایڈمن')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
