
export type Category = 'Dev' | 'Design' | 'Write' | 'Proofread';

// New: Admin Roles
export type AdminRole = 'SuperAdmin' | 'Teacher' | 'Editor' | 'Support' | 'Manager';

export interface Project {
  id: string;
  title: string;
  titleAr?: string; // Manual Arabic Title
  category: Category;
  description: string;
  descriptionAr?: string; // Manual Arabic Description
  images: string[];
  links?: Record<string, string>;
  ratingAvg: number;
  ratingCount: number;
  likes?: number; 
  createdAt: number;
  // Specific for proofreading
  originalText?: string;
  proofreadText?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  titleAr?: string; // Manual Arabic Title
  excerpt: string;
  excerptAr?: string; // Manual Arabic Excerpt
  content: string; // HTML or Markdown
  contentAr?: string; // Manual Arabic Content
  date: string;
  readTime: string;
  image: string;
  tags: string[];
  // Interaction Stats
  likes?: number;
  views?: number;
  createdAt?: any;
}

export interface VideoItem {
  id: string;
  title: string;
  titleAr?: string; // Manual Arabic Title
  description: string;
  descriptionAr?: string; // Manual Arabic Description
  videoUrl: string; 
  thumbnail?: string;
  platform: 'youtube' | 'vimeo' | 'facebook' | 'other';
  aspectRatio?: 'horizontal' | 'vertical' | 'square'; 
  views: number;
  likes: number;
  createdAt: number;
}

export interface Comment {
  id: string;
  projectId?: string; 
  postId?: string;
  videoId?: string; 
  courseId?: string; // Added courseId
  userId: string;
  userName: string;
  userPhoto?: string;
  text: string;
  status: 'approved' | 'pending';
  timestamp: number;
}

export interface Testimonial {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  role?: string; 
  text: string;
  rating: number;
  status: 'approved' | 'pending';
  timestamp: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string; 
  subject: string;
  message: string;
  timestamp: number;
  isRead: boolean;
}

export interface Rating {
  userId: string;
  projectId: string;
  score: number;
}

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  isAdmin: boolean;
  role?: AdminRole; // New: Role based access
}

export interface SocialLink {
  url: string;
  visible: boolean;
}

export interface SiteConfig {
  heroTitle: string;
  heroTitleAr?: string; // Added Arabic Hero Title
  heroSubtitle: string;
  heroSubtitleAr?: string; // Added Arabic Hero Subtitle
  heroImage?: string; 
  bio: string;
  bioAr?: string; // Added Arabic Bio
  email: string;
  contactInfo?: {
    phone?: string;
    address?: string;
    whatsapp?: string;
    telegram?: string;
  };
  socialLinks: {
    github?: SocialLink;
    linkedin?: SocialLink;
    twitter?: SocialLink;
    instagram?: SocialLink;
    facebook?: SocialLink;
    youtube?: SocialLink;
    behance?: SocialLink;
    dribbble?: SocialLink;
    whatsapp?: SocialLink;
    telegram?: SocialLink;
  };
  profileStats?: {
    ratingAvg: number;
    ratingCount: number;
  };
}

export interface DesignCategory {
  id: string;
  name: string;
  nameAr?: string; // Manual Arabic Name
  isVisible: boolean;
  order: number;
}

export interface DesignItem {
  id: string;
  categoryId: string;
  imageUrl: string;
  title?: string;
  titleAr?: string; // Manual Arabic Title
  likes?: number; 
  createdAt: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  titleAr?: string; 
  description: string;
  descriptionAr?: string; 
  price: string;
  priceAr?: string; 
  icon: string; 
  order: number;
}

export interface Course {
  id: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  thumbnail: string;
  price: string;
  priceAr?: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  studentCount: number;
  rating: number;
  videoCount?: number;
  enrollLink?: string; // External link to enroll (e.g., Udemy, or direct contact)
  createdAt: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

// New: Attachment Interface
export interface Attachment {
  name: string;
  url: string;
  type: 'pdf' | 'word' | 'file';
}

export interface CourseItem {
  id: string;
  courseId: string;
  type: 'lesson' | 'quiz';
  title: string;
  titleAr?: string;
  order: number;
  // Lesson specific
  videoUrl?: string;
  duration?: string;
  isFree?: boolean; // Preview
  attachments?: Attachment[]; // New: Files
  // Quiz specific
  questions?: QuizQuestion[];
  createdAt: number;
}

// New: Admin User Database Interface
export interface AdminUser {
  id: string; // usually email
  email: string;
  role: AdminRole;
  addedAt: number;
}
