
import { Project, SiteConfig, BlogPost } from './types';

// نتحقق من التخزين المحلي لمعرفة ما إذا كان المستخدم يريد "الوضع التجريبي"
// الافتراضي هو false (الوضع الحقيقي) إلا إذا قام المستخدم بتفعيله من صفحة تسجيل الدخول
export const USE_MOCK_DATA = typeof localStorage !== 'undefined' && localStorage.getItem('demo_mode') === 'true';

// Admin Email is stored as Base64 to prevent plain-text exposure in the source code.
// Encoded: "islamshonen@gmail.com"
const _HIDDEN_ADMIN_HASH = "aXNsYW1zaG9uZW5AZ21haWwuY29t";

export const ADMIN_EMAIL = typeof atob !== 'undefined' ? atob(_HIDDEN_ADMIN_HASH) : "islamshonen@gmail.com";

// --- Cloudinary Configuration ---
// IMPORTANT: Replace these with your actual Cloudinary Cloud Name and Unsigned Upload Preset
export const CLOUDINARY_CLOUD_NAME = "dqqasayok"; // Updated based on user input
export const CLOUDINARY_UPLOAD_PRESET = "Islashez"; // Ensure this matches your Unsigned Preset in Cloudinary

export const INITIAL_SITE_CONFIG: SiteConfig = {
  heroTitle: "Islam Ashraf Ezz",
  heroSubtitle: "Proofreader · Writer · Designer · Programmer",
  bio: "I bridge the gap between technical precision and creative expression. With a keen eye for detail in proofreading and a passion for robust code, I deliver excellence across multiple disciplines.",
  email: ADMIN_EMAIL,
  contactInfo: {
    phone: "+20 123 456 7890",
    address: "Cairo, Egypt",
    whatsapp: "https://wa.me/201234567890",
    telegram: "https://t.me/username"
  },
  socialLinks: {
    github: { url: "https://github.com", visible: true },
    linkedin: { url: "https://linkedin.com", visible: true },
    twitter: { url: "https://twitter.com", visible: true },
    instagram: { url: "", visible: false },
    facebook: { url: "", visible: false },
    youtube: { url: "", visible: false },
    behance: { url: "", visible: false },
    dribbble: { url: "", visible: false },
    whatsapp: { url: "", visible: false },
    telegram: { url: "", visible: false }
  }
};

export const MOCK_PROJECTS: Project[] = [
  {
    id: '1',
    title: 'E-Commerce Dashboard',
    category: 'Dev',
    description: 'A comprehensive admin dashboard for managing products, orders, and analytics using React and Firebase.',
    images: ['https://picsum.photos/id/1/800/600'],
    links: { demo: '#', github: '#' },
    ratingAvg: 4.8,
    ratingCount: 12,
    createdAt: Date.now()
  },
  {
    id: '2',
    title: 'Modern Brand Identity',
    category: 'Design',
    description: 'Complete brand overhaul including logo design, color theory application, and typography selection.',
    images: ['https://picsum.photos/id/2/800/600', 'https://picsum.photos/id/3/800/600'],
    ratingAvg: 5.0,
    ratingCount: 8,
    createdAt: Date.now() - 10000000
  },
  {
    id: '3',
    title: 'Academic Thesis Proofreading',
    category: 'Proofread',
    description: 'Corrected grammar, improved flow, and ensured academic tone consistency for a Master\'s thesis.',
    images: ['https://picsum.photos/id/4/800/600'],
    ratingAvg: 4.9,
    ratingCount: 5,
    createdAt: Date.now() - 20000000,
    originalText: "The study show that user interaction are heavily influenced by color schemes. It was found that blue buttons results in more clicks then red ones.",
    proofreadText: "The study demonstrates that user interaction is heavily influenced by color schemes. Notably, it was found that blue buttons resulted in a higher click-through rate compared to red ones."
  },
  {
    id: '4',
    title: 'Tech Blog Series',
    category: 'Write',
    description: 'A series of articles explaining complex cloud computing concepts to beginners.',
    images: ['https://picsum.photos/id/5/800/600'],
    links: { read: '#' },
    ratingAvg: 4.7,
    ratingCount: 20,
    createdAt: Date.now() - 5000000
  }
];

// Empty array to ensure no mock posts are shown. Admin must add posts via Dashboard.
export const MOCK_POSTS: BlogPost[] = [];
