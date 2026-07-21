
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStats, subscribeToPendingComments, updateCommentStatus, addProject, updateProject, updateConfig, addBlogPost, updateBlogPost, updateUserCredentials, subscribeToContactMessages, markMessageAsRead, deleteMessage, subscribeToPendingTestimonials, updateTestimonialStatus, deleteProject, deleteBlogPost, getProjects, getBlogPosts, getAllApprovedComments, getAllApprovedTestimonials, deleteComment, deleteTestimonial, subscribeToDesignCategories, subscribeToDesignItems, addDesignCategory, toggleDesignCategoryVisibility, deleteDesignCategory, addDesignItem, updateDesignItem, deleteDesignItem, initializeDesignCategories, addVideo, updateVideo, deleteVideo, getVideos, logout, subscribeToServices, addService, updateService, deleteService, initializeServices, subscribeToCourses, addCourse, updateCourse, deleteCourse, subscribeToCourseCurriculum, addCourseItem, deleteCourseItem, getAdmins, addAdmin, removeAdmin } from '../services/db';
import { Project, Comment, Category, SiteConfig, ContactMessage, Testimonial, BlogPost, DesignCategory, DesignItem, VideoItem, ServiceItem, Course, CourseItem, QuizQuestion, AdminRole, AdminUser, Attachment } from '../types';
import { useConfig } from '../contexts/ConfigContext';
import { BarChart, Users, MessageSquare, Plus, Check, X, UploadCloud, ShieldCheck, Activity, Settings, Save, Video, BookOpen, PenTool, Lock, UserCog, Eye, EyeOff, Inbox, Trash2, Mail, ExternalLink, Quote, Filter, AlertTriangle, Phone, Image as ImageIcon, Palette, Layers, Grid, Loader2, Github, Code, FileText, Link as LinkIcon, Film, PlayCircle, HardDrive, Youtube, Smartphone, Monitor, Square, ToggleLeft, ToggleRight, LogOut, Pencil, MapPin, Zap, Languages, Sparkles, GraduationCap, Clock, FileQuestion, HelpCircle, List, UserPlus, Shield, File } from 'lucide-react';
import { auth } from '../services/firebase';
import { useSound } from '../hooks/useSound';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { uploadToCloudinary } from '../services/cloudinary';
import { ImageWithLoader } from '../components/ImageWithLoader';
import { CustomSelect } from '../components/CustomSelect';
import { subscribeToAuth } from '../services/db';

const AdminDashboard = () => {
  const [currentUser, setCurrentUser] = useState<any>(null); // To check role
  const [activeTab, setActiveTab] = useState<'overview' | 'inbox' | 'projects' | 'blog' | 'designs' | 'videos' | 'courses' | 'services' | 'comments' | 'settings' | 'profile' | 'team'>('overview');
  const [stats, setStats] = useState({ totalProjects: 0, totalComments: 0, avgRating: 0 });
  const navigate = useNavigate();
  
  // Pending Content Lists
  const [pendingComments, setPendingComments] = useState<Comment[]>([]);
  const [pendingTestimonials, setPendingTestimonials] = useState<Testimonial[]>([]);
  
  // Approved Content Lists (for Deletion/Management)
  const [approvedComments, setApprovedComments] = useState<Comment[]>([]);
  const [approvedTestimonials, setApprovedTestimonials] = useState<Testimonial[]>([]);

  // Content Lists
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  
  // Designs Data
  const [designCategories, setDesignCategories] = useState<DesignCategory[]>([]);
  const [designItems, setDesignItems] = useState<DesignItem[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryNameAr, setNewCategoryNameAr] = useState('');
  const [newDesign, setNewDesign] = useState({ categoryId: '', title: '', titleAr: '' });
  const [designFile, setDesignFile] = useState<File | null>(null);

  // Video Data
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [newVideo, setNewVideo] = useState({ 
      title: '', 
      titleAr: '',
      description: '', 
      descriptionAr: '',
      url: '', 
      platform: 'youtube' as any,
      aspectRatio: 'horizontal' as 'horizontal' | 'vertical' | 'square'
  });
  const [videoSourceType, setVideoSourceType] = useState<'link' | 'upload'>('link');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoThumb, setVideoThumb] = useState<File | null>(null);

  // Services Data
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [newService, setNewService] = useState({ 
      title: '', 
      titleAr: '',
      description: '', 
      descriptionAr: '',
      price: '', 
      priceAr: '',
      icon: 'Palette', 
      order: 1 
  });
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

  // Courses Data
  const [courses, setCourses] = useState<Course[]>([]);
  const [newCourse, setNewCourse] = useState({
      title: '',
      titleAr: '',
      description: '',
      descriptionAr: '',
      price: '',
      priceAr: '',
      duration: '',
      level: 'Beginner' as 'Beginner' | 'Intermediate' | 'Advanced',
      enrollLink: ''
  });
  const [courseFile, setCourseFile] = useState<File | null>(null);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  
  // Course Curriculum State
  const [curriculumItems, setCurriculumItems] = useState<CourseItem[]>([]);
  const [curriculumView, setCurriculumView] = useState<'list' | 'addLesson' | 'addQuiz'>('list');
  const [activeCourseTab, setActiveCourseTab] = useState<'info' | 'curriculum'>('info');
  
  // New Lesson Form
  const [newLesson, setNewLesson] = useState({
      title: '',
      titleAr: '',
      videoUrl: '',
      duration: ''
  });
  // Lesson Attachments
  const [lessonAttachments, setLessonAttachments] = useState<Attachment[]>([]);
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);

  // New Quiz Form
  const [newQuiz, setNewQuiz] = useState({
      title: '',
      titleAr: '',
      questions: [] as QuizQuestion[]
  });
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion>({
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0
  });

  // Admin Team Management
  const [adminList, setAdminList] = useState<AdminUser[]>([]);
  const [newAdmin, setNewAdmin] = useState({ email: '', role: 'Editor' as AdminRole });

  const { config: globalConfig } = useConfig();
  const { playHover, playClick, playSuccess } = useSound();
  const { t } = useLanguage();
  const { showToast } = useToast();
  
  // Settings Form State
  const [settingsForm, setSettingsForm] = useState<SiteConfig>(globalConfig);
  const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
  
  // Profile Form State
  const [profileForm, setProfileForm] = useState({ email: '', password: '' });
  
  // Project Form State
  const [newProject, setNewProject] = useState({
    title: '',
    titleAr: '',
    category: 'Dev' as Category,
    description: '',
    descriptionAr: '',
    originalText: '',
    proofreadText: '',
    github: '',
    demo: ''
  });
  const [files, setFiles] = useState<File[]>([]);
  
  // Blog Form State
  const [newPost, setNewPost] = useState({
    title: '',
    titleAr: '',
    excerpt: '',
    excerptAr: '',
    content: '',
    contentAr: '',
    readTime: '5 min read',
    tags: ''
  });
  const [blogFile, setBlogFile] = useState<File | null>(null);

  // Editing States
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [editingDesignId, setEditingDesignId] = useState<string | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [moderationView, setModerationView] = useState<'pending' | 'active'>('pending');

  // Confirmation Modal State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    message: string;
    onConfirm: () => Promise<void>;
    isLoading: boolean;
  }>({
    isOpen: false,
    message: '',
    onConfirm: async () => {},
    isLoading: false,
  });

  useEffect(() => {
    const unsubAuth = subscribeToAuth((u) => {
        setCurrentUser(u);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    // Attempt to initialize missing defaults when admin logs in
    initializeDesignCategories();
    initializeServices(); // Initialize default services if empty

    getStats().then(setStats);
    setSettingsForm(globalConfig);
    
    const unsubComments = subscribeToPendingComments(setPendingComments);
    const unsubMessages = subscribeToContactMessages(setMessages);
    const unsubTestimonials = subscribeToPendingTestimonials(setPendingTestimonials);
    const unsubCats = subscribeToDesignCategories(setDesignCategories);
    const unsubDesigns = subscribeToDesignItems(setDesignItems);
    const unsubServices = subscribeToServices(setServices);
    const unsubCourses = subscribeToCourses(setCourses);

    fetchContentLists();

    return () => {
        unsubComments();
        unsubMessages();
        unsubTestimonials();
        unsubCats();
        unsubDesigns();
        unsubServices();
        unsubCourses();
    };
  }, [globalConfig]);

  // Subscribe to curriculum when editing a course
  useEffect(() => {
      if (editingCourseId) {
          const unsub = subscribeToCourseCurriculum(editingCourseId, setCurriculumItems);
          return () => unsub();
      } else {
          setCurriculumItems([]);
      }
  }, [editingCourseId]);

  const fetchContentLists = async () => {
      getProjects().then(setProjects);
      getBlogPosts().then(setBlogPosts);
      getVideos().then(setVideos);
  };

  const fetchApprovedContent = async () => {
      if (moderationView === 'active') {
          getAllApprovedComments().then(setApprovedComments);
          getAllApprovedTestimonials().then(setApprovedTestimonials);
      }
  };

  // Fetch admins if tab is team
  useEffect(() => {
      if (activeTab === 'team') {
          getAdmins().then(setAdminList);
      }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'comments') {
        fetchApprovedContent();
    }
  }, [activeTab, moderationView]);

  // Helper to trigger custom confirmation modal
  const handleConfirmAction = (message: string, action: () => Promise<void>) => {
      playClick();
      setConfirmDialog({
          isOpen: true,
          message,
          onConfirm: action,
          isLoading: false
      });
  };

  // Helper to execute the confirmed action
  const executeConfirmation = async () => {
      if (confirmDialog.isLoading) return;
      
      setConfirmDialog(prev => ({ ...prev, isLoading: true }));
      try {
          await confirmDialog.onConfirm();
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      } catch (error: any) {
          console.error("Action failed:", error);
          showToast(`Action failed: ${error.message}`, 'error');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      } finally {
          setConfirmDialog(prev => ({ ...prev, isLoading: false }));
      }
  };

  const handleLogout = async () => {
      playClick();
      await logout();
      navigate('/login');
  };

  // --- Role Checker Helper ---
  const canAccess = (feature: string) => {
      if (!currentUser) return false;
      const role = currentUser.role || 'SuperAdmin'; // Default to SuperAdmin if role is undefined but isAdmin is true
      
      if (role === 'SuperAdmin') return true;

      switch (feature) {
          case 'team': return role === 'SuperAdmin';
          case 'settings': return role === 'SuperAdmin';
          case 'courses': return role === 'Teacher';
          case 'blog': return role === 'Editor';
          case 'inbox': 
          case 'comments': return role === 'Support';
          case 'projects':
          case 'designs':
          case 'videos':
          case 'services': return role === 'Manager';
          default: return false;
      }
  };

  // --- Admin Team Handlers ---
  const handleAddAdmin = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newAdmin.email) return;
      playClick();
      try {
          await addAdmin(newAdmin.email, newAdmin.role);
          showToast(t('adminAdded'), 'success');
          setNewAdmin({ email: '', role: 'Editor' });
          getAdmins().then(setAdminList); // Refresh
      } catch (e: any) {
          showToast(e.message, 'error');
      }
  };

  const handleRemoveAdmin = (email: string) => {
      handleConfirmAction("Remove this admin?", async () => {
          await removeAdmin(email);
          setAdminList(prev => prev.filter(a => a.email !== email));
          showToast(t('adminRemoved'), 'info');
      });
  };

  // --- Course Handlers ---
  const handleEditCourse = (course: Course) => {
    setEditingCourseId(course.id);
    setActiveCourseTab('info');
    setNewCourse({
      title: course.title,
      titleAr: course.titleAr || '',
      description: course.description,
      descriptionAr: course.descriptionAr || '',
      price: course.price,
      priceAr: course.priceAr || '',
      duration: course.duration,
      level: course.level,
      enrollLink: course.enrollLink || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditCourse = () => {
    setEditingCourseId(null);
    setNewCourse({ title: '', titleAr: '', description: '', descriptionAr: '', price: '', priceAr: '', duration: '', level: 'Beginner', enrollLink: '' });
    setCourseFile(null);
    setActiveCourseTab('info');
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseFile && !editingCourseId) {
       showToast("Please upload a thumbnail for the course.", "error");
       return;
    }
    
    playClick();
    setIsUploading(true);
    try {
       const courseData = {
           title: newCourse.title,
           titleAr: newCourse.titleAr,
           description: newCourse.description,
           descriptionAr: newCourse.descriptionAr,
           price: newCourse.price,
           priceAr: newCourse.priceAr,
           duration: newCourse.duration,
           level: newCourse.level,
           enrollLink: newCourse.enrollLink
       };

       if (editingCourseId) {
          await updateCourse(editingCourseId, courseData, courseFile || undefined);
          showToast(t('courseUpdated'), 'success');
          // Don't close edit mode to allow adding curriculum immediately
       } else {
          await addCourse(courseData, courseFile!);
          showToast(t('courseAdded'), 'success');
          setNewCourse({ title: '', titleAr: '', description: '', descriptionAr: '', price: '', priceAr: '', duration: '', level: 'Beginner', enrollLink: '' });
          setCourseFile(null);
       }
       playSuccess();
    } catch(e: any) {
       showToast(e.message, "error");
    } finally {
       setIsUploading(false);
    }
  };

  const handleDeleteCourse = (id: string) => {
     handleConfirmAction(t('deleteCourseConfirm'), async () => {
        await deleteCourse(id);
        showToast(t('courseDeleted'), 'info');
     });
  };

  // Curriculum Handlers
  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files || e.target.files.length === 0) return;
      const file = e.target.files[0];
      
      setIsUploadingAttachment(true);
      try {
          const url = await uploadToCloudinary(file);
          const type = file.type.includes('pdf') ? 'pdf' : (file.type.includes('word') || file.type.includes('document') ? 'word' : 'file');
          
          setLessonAttachments(prev => [...prev, {
              name: file.name,
              url,
              type: type as any
          }]);
          showToast("File attached successfully", "success");
      } catch (err: any) {
          showToast("Attachment upload failed", "error");
      } finally {
          setIsUploadingAttachment(false);
      }
  };

  const handleRemoveAttachment = (index: number) => {
      setLessonAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddLesson = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingCourseId) return;
      playClick();
      try {
          await addCourseItem(editingCourseId, {
              type: 'lesson',
              title: newLesson.title,
              titleAr: newLesson.titleAr,
              videoUrl: newLesson.videoUrl,
              duration: newLesson.duration,
              attachments: lessonAttachments,
              order: curriculumItems.length + 1
          });
          setNewLesson({ title: '', titleAr: '', videoUrl: '', duration: '' });
          setLessonAttachments([]);
          setCurriculumView('list');
          showToast(t('itemAdded'), 'success');
      } catch (e) { console.error(e); }
  };

  const handleAddQuestion = () => {
      if (!currentQuestion.question) return;
      setNewQuiz(prev => ({
          ...prev,
          questions: [...prev.questions, currentQuestion]
      }));
      setCurrentQuestion({ question: '', options: ['', '', '', ''], correctIndex: 0 });
  };

  const handleAddQuiz = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingCourseId) return;
      // Add last question if pending
      let finalQuestions = [...newQuiz.questions];
      if (currentQuestion.question) {
          finalQuestions.push(currentQuestion);
      }
      
      if (finalQuestions.length === 0) {
          showToast("Quiz must have at least one question.", 'error');
          return;
      }

      playClick();
      try {
          await addCourseItem(editingCourseId, {
              type: 'quiz',
              title: newQuiz.title,
              titleAr: newQuiz.titleAr,
              questions: finalQuestions,
              order: curriculumItems.length + 1
          });
          setNewQuiz({ title: '', titleAr: '', questions: [] });
          setCurrentQuestion({ question: '', options: ['', '', '', ''], correctIndex: 0 });
          setCurriculumView('list');
          showToast(t('itemAdded'), 'success');
      } catch (e) { console.error(e); }
  };

  const handleDeleteCurriculumItem = (itemId: string) => {
      if (!editingCourseId) return;
      handleConfirmAction(t('deleteItem'), async () => {
          await deleteCourseItem(editingCourseId, itemId);
          showToast('Item deleted', 'info');
      });
  };

  // --- Service Handlers ---

  const handleEditService = (service: ServiceItem) => {
      setEditingServiceId(service.id);
      setNewService({
          title: service.title,
          titleAr: service.titleAr || '',
          description: service.description,
          descriptionAr: service.descriptionAr || '',
          price: service.price,
          priceAr: service.priceAr || '',
          icon: service.icon,
          order: service.order
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditService = () => {
      setEditingServiceId(null);
      setNewService({ title: '', titleAr: '', description: '', descriptionAr: '', price: '', priceAr: '', icon: 'Palette', order: 1 });
  };

  const handleAddService = async (e: React.FormEvent) => {
      e.preventDefault();
      playClick();
      try {
          if (editingServiceId) {
              await updateService(editingServiceId, newService);
              showToast(t('serviceUpdated'), 'success');
              setEditingServiceId(null);
          } else {
              await addService(newService);
              showToast(t('serviceAdded'), 'success');
          }
          setNewService({ title: '', titleAr: '', description: '', descriptionAr: '', price: '', priceAr: '', icon: 'Palette', order: 1 });
      } catch (e: any) {
          showToast(e.message, 'error');
      }
  };

  const handleDeleteService = (id: string) => {
      handleConfirmAction("Delete this service?", async () => {
          await deleteService(id);
          showToast(t('serviceDeleted'), 'info');
      });
  };

  const serviceIcons = [
      { value: 'Palette', label: 'Palette (Design)', icon: Palette },
      { value: 'BookOpen', label: 'Book (Proofreading)', icon: BookOpen },
      { value: 'PenTool', label: 'Pen (Writing)', icon: PenTool },
      { value: 'Video', label: 'Video', icon: Video },
      { value: 'FileText', label: 'File Text', icon: FileText },
      { value: 'Code', label: 'Code (Programming)', icon: Code }, 
  ];

  // --- Project Handlers ---

  const handleEditProject = (project: Project) => {
      playClick();
      setEditingProjectId(project.id);
      setNewProject({
          title: project.title,
          titleAr: project.titleAr || '',
          category: project.category,
          description: project.description,
          descriptionAr: project.descriptionAr || '',
          originalText: project.originalText || '',
          proofreadText: project.proofreadText || '',
          github: project.links?.github || '',
          demo: project.links?.demo || ''
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditProject = () => {
      setEditingProjectId(null);
      setNewProject({ title: '', titleAr: '', category: 'Dev', description: '', descriptionAr: '', originalText: '', proofreadText: '', github: '', demo: '' });
      setFiles([]);
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setIsUploading(true);
    try {
        const projectData = {
            title: newProject.title,
            titleAr: newProject.titleAr,
            category: newProject.category,
            description: newProject.description,
            descriptionAr: newProject.descriptionAr,
            originalText: newProject.originalText,
            proofreadText: newProject.proofreadText,
            links: {
                github: newProject.github,
                demo: newProject.demo
            }
        };

        if (editingProjectId) {
            await updateProject(editingProjectId, projectData, files);
            showToast('Project Updated Successfully', 'success');
            setEditingProjectId(null);
        } else {
            await addProject(projectData, files);
            showToast('Project Added Successfully', 'success');
        }
        
        playSuccess();
        setNewProject({ title: '', titleAr: '', category: 'Dev', description: '', descriptionAr: '', originalText: '', proofreadText: '', github: '', demo: '' });
        setFiles([]);
        fetchContentLists(); 
    } catch (error: any) {
        console.error("Project Error:", error);
        showToast(`Error: ${error.message}`, 'error');
    } finally {
        setIsUploading(false);
    }
  };

  const handleDeleteProject = (id: string) => {
      handleConfirmAction("Are you sure you want to delete this project? This cannot be undone.", async () => {
          await deleteProject(id);
          playSuccess();
          showToast('Project deleted successfully', 'success');
          setProjects(prev => prev.filter(p => p.id !== id));
      });
  };

  const projectCategories = [
      { value: 'Dev', label: t('software'), icon: Code },
      { value: 'Proofread', label: t('proofread'), icon: BookOpen },
      { value: 'Write', label: t('write'), icon: PenTool },
      { value: 'Design', label: t('design'), icon: Palette } 
  ];

  // --- Blog Handlers ---

  const handleEditPost = (post: BlogPost) => {
      playClick();
      setEditingPostId(post.id);
      setNewPost({
          title: post.title,
          titleAr: post.titleAr || '',
          excerpt: post.excerpt,
          excerptAr: post.excerptAr || '',
          content: post.content,
          contentAr: post.contentAr || '',
          readTime: post.readTime,
          tags: post.tags.join(', ')
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditPost = () => {
      setEditingPostId(null);
      setNewPost({ title: '', titleAr: '', excerpt: '', excerptAr: '', content: '', contentAr: '', readTime: '5 min read', tags: '' });
      setBlogFile(null);
  };

  const handleAddBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogFile && !editingPostId) {
        showToast("Please select a cover image for the blog post.", 'warning');
        return;
    }
    playClick();
    setIsUploading(true);
    try {
        const tagsArray = newPost.tags.split(',').map(t => t.trim()).filter(t => t);
        const postData = {
            title: newPost.title,
            titleAr: newPost.titleAr,
            excerpt: newPost.excerpt,
            excerptAr: newPost.excerptAr,
            content: newPost.content,
            contentAr: newPost.contentAr,
            readTime: newPost.readTime,
            tags: tagsArray
        };

        if (editingPostId) {
            await updateBlogPost(editingPostId, postData, blogFile || undefined);
            showToast('Blog Post Updated Successfully', 'success');
            setEditingPostId(null);
        } else {
            await addBlogPost(postData, blogFile!);
            showToast('Blog Post Published Successfully', 'success');
        }
        
        playSuccess();
        setNewPost({ title: '', titleAr: '', excerpt: '', excerptAr: '', content: '', contentAr: '', readTime: '5 min read', tags: '' });
        setBlogFile(null);
        fetchContentLists(); 
    } catch (error: any) {
         console.error("Blog Error:", error);
         showToast(`Error: ${error.message}`, 'error');
    } finally {
        setIsUploading(false);
    }
  };

  const handleDeletePost = (id: string) => {
      handleConfirmAction("Are you sure you want to delete this article? This cannot be undone.", async () => {
          await deleteBlogPost(id);
          playSuccess();
          showToast('Article deleted successfully', 'success');
          setBlogPosts(prev => prev.filter(p => p.id !== id));
      });
  };

  // --- Design Gallery Handlers ---

  const handleEditDesign = (item: DesignItem) => {
      setEditingDesignId(item.id);
      setNewDesign({ categoryId: item.categoryId, title: item.title || '', titleAr: item.titleAr || '' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditDesign = () => {
      setEditingDesignId(null);
      setNewDesign({ categoryId: '', title: '', titleAr: '' });
      setDesignFile(null);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newCategoryName.trim()) return;
      playClick();
      try {
          await addDesignCategory(newCategoryName, newCategoryNameAr);
          setNewCategoryName('');
          setNewCategoryNameAr('');
          showToast('Category Added', 'success');
      } catch (e) { console.error(e); }
  };

  const handleDeleteCategory = (id: string) => {
      handleConfirmAction(t('deleteCategoryConfirm'), async () => {
          await deleteDesignCategory(id);
          showToast('Category Deleted', 'info');
      });
  };

  const handleToggleCategory = async (id: string, current: boolean) => {
      playClick();
      await toggleDesignCategoryVisibility(id, current);
  };

  const handleUploadDesign = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newDesign.categoryId || (!designFile && !editingDesignId)) {
          showToast("Please select a category and an image", "error");
          return;
      }
      playClick();
      setIsUploading(true);
      try {
          if (editingDesignId) {
              await updateDesignItem(editingDesignId, { categoryId: newDesign.categoryId, title: newDesign.title, titleAr: newDesign.titleAr });
              if (designFile) {
                  showToast("Note: Image update not supported in edit mode. Please delete and re-upload if you need to change the image.", 'info');
              } else {
                  showToast(t('designMetadataUpdated') as any || "Design Metadata Updated", "success");
              }
              setEditingDesignId(null);
          } else {
              await addDesignItem(newDesign.categoryId, designFile!, newDesign.title, newDesign.titleAr);
              showToast("Design Uploaded Successfully", "success");
          }
          
          playSuccess();
          setNewDesign({ categoryId: '', title: '', titleAr: '' });
          setDesignFile(null);
      } catch(e: any) {
          showToast(e.message, "error");
      } finally {
          setIsUploading(false);
      }
  };

  const handleDeleteDesign = (id: string) => {
      handleConfirmAction("Delete this design image?", async () => {
          await deleteDesignItem(id);
          showToast("Design Deleted", "info");
      });
  };

  // --- Video Handlers ---
  const handleEditVideo = (video: VideoItem) => {
      setEditingVideoId(video.id);
      setNewVideo({
          title: video.title,
          titleAr: video.titleAr || '',
          description: video.description,
          descriptionAr: video.descriptionAr || '',
          url: video.videoUrl,
          platform: video.platform,
          aspectRatio: video.aspectRatio || 'horizontal'
      });
      setVideoSourceType(video.platform === 'other' ? 'upload' : 'link');
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditVideo = () => {
      setEditingVideoId(null);
      setNewVideo({ title: '', titleAr: '', description: '', descriptionAr: '', url: '', platform: 'youtube', aspectRatio: 'horizontal' });
      setVideoFile(null);
      setVideoThumb(null);
  };

  const handleAddVideo = async (e: React.FormEvent) => {
      e.preventDefault();
      
      // Validation
      if (videoSourceType === 'link' && !newVideo.url) {
          showToast('Please enter a video URL', 'error');
          return;
      }
      if (videoSourceType === 'upload' && !videoFile && !editingVideoId) {
          showToast('Please select a video file', 'error');
          return;
      }

      playClick();
      setIsUploading(true);
      try {
          let finalUrl = newVideo.url;
          let finalPlatform = newVideo.platform;
          
          if (videoSourceType === 'upload' && videoFile) {
              finalUrl = await uploadToCloudinary(videoFile);
              finalPlatform = 'other'; 
          }
          
          let uploadedThumbUrl = undefined;
          if (videoThumb) {
             uploadedThumbUrl = await uploadToCloudinary(videoThumb);
          }

          const videoData = {
              title: newVideo.title,
              titleAr: newVideo.titleAr,
              description: newVideo.description,
              descriptionAr: newVideo.descriptionAr,
              videoUrl: finalUrl,
              platform: finalPlatform,
              aspectRatio: newVideo.aspectRatio,
              thumbnail: uploadedThumbUrl 
          };

          if (editingVideoId) {
              await updateVideo(editingVideoId, videoData, videoThumb);
              showToast('Video Updated Successfully', 'success');
              setEditingVideoId(null);
          } else {
              await addVideo(videoData as any, videoThumb);
              showToast(t('videoAdded'), 'success');
          }
          
          playSuccess();
          setNewVideo({ title: '', titleAr: '', description: '', descriptionAr: '', url: '', platform: 'youtube', aspectRatio: 'horizontal' });
          setVideoFile(null);
          setVideoThumb(null);
          fetchContentLists();
      } catch(e: any) {
          showToast(e.message, "error");
      } finally {
          setIsUploading(false);
      }
  };

  const handleDeleteVideo = (id: string) => {
      handleConfirmAction("Delete this video?", async () => {
          await deleteVideo(id);
          showToast("Video Deleted", "info");
          setVideos(prev => prev.filter(v => v.id !== id));
      });
  };

  // ... (Settings and Profile Handlers remain same) ...
  const handleUpdateSettings = async (e: React.FormEvent) => {
      e.preventDefault();
      playClick();
      setIsUploading(true);
      try {
        let updatedConfig = { ...settingsForm };
        if (heroImageFile) {
            const url = await uploadToCloudinary(heroImageFile);
            updatedConfig.heroImage = url;
        }
        await updateConfig(updatedConfig);
        playSuccess();
        showToast('Site Configuration Updated Successfully', 'success');
        setHeroImageFile(null);
      } catch (error: any) {
          console.error(error);
          showToast('Failed to update settings', 'error');
      } finally {
          setIsUploading(false);
      }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
      e.preventDefault();
      playClick();
      try {
          await updateUserCredentials(profileForm.email, profileForm.password);
          playSuccess();
          showToast('Profile Updated. Sign in again if needed.', 'success');
          setProfileForm({ email: '', password: '' });
      } catch (error: any) {
          console.error(error);
          showToast(error.message, 'error');
      }
  };

  // Moderation handlers
  const handleApproveComment = async (id: string) => { playSuccess(); await updateCommentStatus(id, 'approved'); showToast('Comment Approved', 'success'); }
  const handleRejectComment = (id: string) => { handleConfirmAction("Reject?", async () => { await updateCommentStatus(id, 'rejected'); showToast('Rejected', 'info'); }); }
  const handleDeleteApprovedComment = (id: string) => { handleConfirmAction("Delete?", async () => { await deleteComment(id); setApprovedComments(prev => prev.filter(c => c.id !== id)); }); }
  const handleApproveTestimonial = async (id: string) => { playSuccess(); await updateTestimonialStatus(id, 'approved'); showToast('Approved', 'success'); }
  const handleRejectTestimonial = (id: string) => { handleConfirmAction("Reject?", async () => { await updateTestimonialStatus(id, 'rejected'); }); }
  const handleDeleteApprovedTestimonial = (id: string) => { handleConfirmAction("Delete?", async () => { await deleteTestimonial(id); setApprovedTestimonials(prev => prev.filter(t => t.id !== id)); }); }
  const handleMarkMessageRead = async (id: string) => { playClick(); await markMessageAsRead(id); showToast('Read', 'info'); }
  const handleDeleteMessage = (id: string) => { handleConfirmAction("Delete?", async () => { await deleteMessage(id); }); }
  const handleTabChange = (tab: any) => { playClick(); setActiveTab(tab); }

  const socialKeys = ['github', 'linkedin', 'twitter', 'instagram', 'facebook', 'youtube', 'behance', 'dribbble', 'whatsapp', 'telegram'];
  const unreadMessagesCount = messages.filter(m => !m.isRead).length;
  const totalPending = pendingComments.length + pendingTestimonials.length;

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="glass-panel p-6 rounded-2xl border border-white/50 relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
        <Icon className="w-16 h-16" />
      </div>
      <div className="relative z-10">
        <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">{title}</h3>
        <p className="text-3xl font-display font-bold text-navy-900">{value}</p>
      </div>
    </div>
  );

  // Filter Tabs based on role
  const tabs = [
      { id: 'overview', label: t('adminOverview'), show: true },
      { id: 'inbox', label: t('adminInbox'), badge: unreadMessagesCount, show: canAccess('inbox') },
      { id: 'projects', label: t('adminProjects'), show: canAccess('projects') },
      { id: 'services', label: t('adminServices'), show: canAccess('services') },
      { id: 'designs', label: t('adminDesigns'), show: canAccess('designs') },
      { id: 'videos', label: t('adminVideos'), show: canAccess('videos') },
      { id: 'courses', label: t('adminCourses'), show: canAccess('courses') },
      { id: 'blog', label: t('adminBlog'), show: canAccess('blog') },
      { id: 'comments', label: t('adminModeration'), badge: totalPending, show: canAccess('comments') },
      { id: 'team', label: t('adminTeam'), show: canAccess('team') },
      { id: 'settings', label: t('adminSettings'), show: canAccess('settings') },
      { id: 'profile', label: t('adminProfile'), show: true }
  ].filter(t => t.show);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* ... Confirmation Modal (same as before) ... */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-navy-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-100">
                <div className="flex flex-col items-center text-center">
                    <h3 className="text-xl font-bold text-navy-900 mb-2">{t('confirm')}</h3>
                    <p className="text-slate-500 text-sm mb-4">{confirmDialog.message}</p>
                    <div className="flex gap-3 w-full">
                        <button onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))} className="flex-1 px-4 py-2 bg-slate-100 rounded-xl">{t('cancel')}</button>
                        <button onClick={executeConfirmation} className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl">{confirmDialog.isLoading ? '...' : t('confirm')}</button>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Header and Stats */}
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-3xl font-display font-bold text-white flex items-center"><Activity className="mr-3 text-primary-400 w-8 h-8" /> {t('commandCenter')}</h1>
        <div className="flex items-center gap-3">
            <span className="text-xs bg-white/20 text-white border border-white/30 px-3 py-1 rounded-full animate-pulse hidden sm:inline-block">{t('systemOperational')}</span>
            <button onClick={handleLogout} className="bg-red-500/20 hover:bg-red-50 text-red-200 hover:text-white border border-red-500/30 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center"><LogOut className="w-4 h-4 mr-2" /> {t('logout')}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <StatCard title={t('totalProjects')} value={stats.totalProjects} icon={BarChart} color="text-primary-500" />
        <StatCard title={t('unreadMessages')} value={unreadMessagesCount} icon={Inbox} color="text-emerald-500" />
        <StatCard title={t('pendingReview')} value={totalPending} icon={MessageSquare} color="text-purple-500" />
      </div>

      <div className="flex flex-wrap gap-2 bg-navy-950/30 p-1.5 rounded-xl border border-white/10 w-fit mb-8 backdrop-blur-sm">
        {tabs.map(tab => (
            <button key={tab.id} onClick={() => handleTabChange(tab.id as any)} className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center ${activeTab === tab.id ? 'bg-white text-navy-900 shadow-lg' : 'text-white/70 hover:text-white hover:bg-white/10'}`}>
                {tab.label} {tab.badge && tab.badge > 0 && <span className="ml-2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full animate-pulse">{tab.badge}</span>}
            </button>
        ))}
      </div>
      
      {/* ... Inbox ... */}
      {activeTab === 'inbox' && (
        <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-xl font-bold text-navy-900 mb-6 flex items-center"><Inbox className="w-5 h-5 mr-2 text-primary-600" /> {t('inbox')}</h2>
            {messages.length === 0 ? <div className="text-center text-slate-500 py-12"><Inbox className="w-12 h-12 mx-auto text-slate-300 mb-4" /><p>{t('noMessages')}</p></div> : (
                <div className="space-y-4">
                    {messages.map(msg => (
                        <div key={msg.id} className={`bg-white rounded-xl p-4 md:p-6 border transition-all ${msg.isRead ? 'border-slate-200 opacity-80' : 'border-primary-200 shadow-md ring-1 ring-primary-100'}`}>
                            <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4 gap-2">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-navy-900 text-lg break-words">{msg.subject}</h3>
                                    <div className="flex flex-col gap-1 text-sm text-slate-500 mt-1">
                                        <span className="font-medium text-slate-700">{msg.name}</span>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {msg.email && <span className="text-xs bg-slate-100 px-2 py-1 rounded border border-slate-200 flex items-center max-w-full break-all"><Mail className="w-3 h-3 mr-1 flex-shrink-0"/>{msg.email}</span>}
                                            {msg.phone && <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded border border-emerald-200 flex items-center max-w-full"><Phone className="w-3 h-3 mr-1 flex-shrink-0"/>{msg.phone}</span>}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-xs text-slate-400 font-mono whitespace-nowrap bg-slate-50 px-2 py-1 rounded self-start md:self-auto">{new Date(msg.timestamp).toLocaleString()}</div>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-lg text-slate-700 text-sm mb-4 leading-relaxed whitespace-pre-wrap break-words">{msg.message}</div>
                            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                                {!msg.isRead && <button onClick={() => handleMarkMessageRead(msg.id)} className="text-xs font-bold text-emerald-600 hover:bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center"><Check className="w-3.5 h-3.5 mr-1" /> {t('markRead')}</button>}
                                <button type="button" onClick={() => handleDeleteMessage(msg.id)} className="text-xs font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg flex items-center"><Trash2 className="w-3.5 h-3.5 mr-1" /> {t('delete')}</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      )}

      {/* Team Management Tab */}
      {activeTab === 'team' && (
          <div className="space-y-6">
              <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
                  <h2 className="text-xl font-bold text-navy-900 flex items-center mb-6"><UserPlus className="w-5 h-5 mr-2 text-primary-600" /> {t('addAdmin')}</h2>
                  <form onSubmit={handleAddAdmin} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('adminEmail')}</label>
                              <input type="email" required value={newAdmin.email} onChange={e => setNewAdmin({...newAdmin, email: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 outline-none focus:border-primary-500" placeholder="admin@example.com" />
                          </div>
                          <div>
                              <CustomSelect 
                                label={t('adminRole')} 
                                value={newAdmin.role} 
                                onChange={(val) => setNewAdmin({...newAdmin, role: val as any})} 
                                options={[
                                    { value: 'Teacher', label: t('roleTeacher'), icon: GraduationCap },
                                    { value: 'Editor', label: t('roleEditor'), icon: PenTool },
                                    { value: 'Support', label: t('roleSupport'), icon: MessageSquare },
                                    { value: 'Manager', label: t('roleManager'), icon: Shield },
                                    { value: 'SuperAdmin', label: t('roleSuperAdmin'), icon: ShieldCheck }
                                ]} 
                              />
                          </div>
                      </div>
                      <button type="submit" className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl hover:bg-primary-500 transition-all flex items-center justify-center"><UserPlus className="w-5 h-5 mr-2" /> {t('addAdmin')}</button>
                  </form>
              </div>

              <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
                  <h3 className="text-lg font-bold text-navy-900 mb-4">{t('existingAdmins')}</h3>
                  <div className="space-y-3">
                      {adminList.map((admin) => (
                          <div key={admin.id} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                              <div>
                                  <h4 className="font-bold text-navy-900">{admin.email}</h4>
                                  <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded border border-primary-200 font-mono">{t(`role${admin.role}` as any)}</span>
                              </div>
                              <button onClick={() => handleRemoveAdmin(admin.email)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors"><Trash2 className="w-5 h-5" /></button>
                          </div>
                      ))}
                      {adminList.length === 0 && <p className="text-slate-500 italic text-center py-4">No sub-admins found.</p>}
                  </div>
              </div>
          </div>
      )}

      {/* Services Management Tab */}
      {activeTab === 'services' && (
        <div className="space-y-6">
             <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-navy-900 flex items-center"><Zap className="w-5 h-5 mr-2 text-primary-600" /> {editingServiceId ? t('editService') : t('addNewService')}</h2>
                    {editingServiceId && <button onClick={handleCancelEditService} className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-600 px-3 py-1 rounded-full transition-colors">{t('cancelEdit')}</button>}
                 </div>
                 <form onSubmit={handleAddService} className="space-y-6">
                     <div className="grid md:grid-cols-2 gap-6">
                         <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('serviceTitle')} (EN)</label>
                             <input type="text" required value={newService.title} onChange={e => setNewService({...newService, title: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-primary-500 outline-none" />
                         </div>
                         <div>
                             <label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('serviceTitle')} (AR)</label>
                             <input type="text" dir="rtl" value={newService.titleAr || ''} onChange={e => setNewService({...newService, titleAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="عنوان الخدمة" />
                         </div>
                     </div>
                     <div className="grid md:grid-cols-2 gap-6">
                         <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('priceString')} (EN)</label>
                             <input type="text" required value={newService.price} onChange={e => setNewService({...newService, price: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-primary-500 outline-none" />
                         </div>
                         <div>
                             <label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('priceString')} (AR)</label>
                             <input type="text" dir="rtl" value={newService.priceAr || ''} onChange={e => setNewService({...newService, priceAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="السعر" />
                         </div>
                     </div>
                     <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('description')} (EN)</label>
                            <textarea required value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-primary-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('description')} (AR)</label>
                            <textarea dir="rtl" value={newService.descriptionAr || ''} onChange={e => setNewService({...newService, descriptionAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-emerald-500 outline-none" placeholder="وصف الخدمة" />
                        </div>
                     </div>
                     <div className="grid md:grid-cols-2 gap-6">
                        <CustomSelect label="Icon" value={newService.icon} onChange={(val) => setNewService({...newService, icon: val})} options={serviceIcons} />
                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('order')}</label><input type="number" value={newService.order} onChange={e => setNewService({...newService, order: Number(e.target.value)})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-primary-500 outline-none" /></div>
                     </div>
                    <button type="submit" className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl hover:bg-primary-500 transition-all flex items-center justify-center"><Save className="w-5 h-5 mr-2" /> {editingServiceId ? t('updateService') : t('addService')}</button>
                 </form>
            </div>
            <div className="grid gap-4">
                 <h3 className="font-bold text-white text-lg mt-8 mb-4">{t('existingServices')}</h3>
                 {services.map(s => (
                     <div key={s.id} className={`glass-panel p-4 rounded-xl border border-white/50 flex items-center justify-between ${editingServiceId === s.id ? 'ring-2 ring-primary-500' : ''}`}>
                         <div><h4 className="font-bold text-navy-900">{s.title}</h4><span className="text-xs text-slate-500 font-mono">{s.price}</span></div>
                         <div className="flex gap-2"><button onClick={() => handleEditService(s)} className="p-2 text-primary-500 hover:bg-primary-50 rounded-lg"><Pencil className="w-5 h-5" /></button><button onClick={() => handleDeleteService(s.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button></div>
                     </div>
                 ))}
            </div>
        </div>
      )}

      {/* Projects */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
            <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-navy-900 flex items-center"><Plus className="w-5 h-5 mr-2 text-primary-600" /> {editingProjectId ? t('editProject') : t('addNewProject')}</h2>
                    {editingProjectId && <button onClick={handleCancelEditProject} className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-600 px-3 py-1 rounded-full transition-colors">{t('cancelEdit')}</button>}
                 </div>
                 <form onSubmit={handleAddProject} className="space-y-6">
                     <div className="grid md:grid-cols-2 gap-6">
                         <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('projectTitle')} (EN)</label><input type="text" required value={newProject.title} onChange={e => setNewProject({...newProject, title: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-primary-500 outline-none" /></div>
                         <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('projectTitle')} (AR)</label><input type="text" dir="rtl" value={newProject.titleAr || ''} onChange={e => setNewProject({...newProject, titleAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="عنوان المشروع" /></div>
                     </div>
                     <CustomSelect label="Category" value={newProject.category} onChange={(val) => setNewProject({...newProject, category: val as any})} options={projectCategories} />
                     <div className="grid md:grid-cols-2 gap-6">
                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('description')} (EN)</label><textarea required value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 h-32 resize-none focus:border-primary-500 outline-none" /></div>
                        <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('description')} (AR)</label><textarea dir="rtl" value={newProject.descriptionAr || ''} onChange={e => setNewProject({...newProject, descriptionAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 h-32 resize-none focus:border-emerald-500 outline-none" placeholder="وصف المشروع" /></div>
                     </div>
                     {/* Proofreading Fields (Optional) */}
                     {newProject.category === 'Proofread' && (
                         <div className="grid md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                             <div><label className="block text-xs font-bold text-red-500 uppercase mb-2">{t('originalText')}</label><textarea value={newProject.originalText} onChange={e => setNewProject({...newProject, originalText: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 h-40 text-sm focus:border-red-300 outline-none" /></div>
                             <div><label className="block text-xs font-bold text-emerald-500 uppercase mb-2">{t('polishedText')}</label><textarea value={newProject.proofreadText} onChange={e => setNewProject({...newProject, proofreadText: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 h-40 text-sm focus:border-emerald-300 outline-none" /></div>
                         </div>
                     )}
                     {/* Dev Links */}
                     {newProject.category === 'Dev' && (
                         <div className="grid md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                             <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2 flex items-center"><Github className="w-3 h-3 mr-1" /> {t('githubRepo')}</label><input type="url" value={newProject.github} onChange={e => setNewProject({...newProject, github: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:border-primary-500 outline-none" placeholder="https://github.com/..." /></div>
                             <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2 flex items-center"><ExternalLink className="w-3 h-3 mr-1" /> {t('liveDemo')}</label><input type="url" value={newProject.demo} onChange={e => setNewProject({...newProject, demo: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:border-primary-500 outline-none" placeholder="https://..." /></div>
                         </div>
                     )}
                     <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-8 hover:bg-slate-50 transition-colors text-center cursor-pointer group">
                        <input type="file" multiple accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setFiles(Array.from(e.target.files || []))} />
                        <div className="flex flex-col items-center"><UploadCloud className="w-10 h-10 text-slate-300 group-hover:text-primary-500 mb-2" /><span className="text-slate-500 font-bold">{files.length > 0 ? `${files.length} ${t('imagesSelected')}` : (editingProjectId ? t('uploadNewImages') : t('dropImages'))}</span></div>
                    </div>
                    <button type="submit" disabled={isUploading} className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl hover:bg-primary-500 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed">
                         {isUploading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /><span>{t('processing')}</span></> : <><Save className="w-5 h-5 mr-2" /> {editingProjectId ? t('updateProject') : t('publishProject')}</>}
                    </button>
                 </form>
            </div>
            <div className="grid gap-4">
                 <h3 className="font-bold text-white text-lg mt-8 mb-4">{t('existingProjects')}</h3>
                 {projects.map(p => (
                     <div key={p.id} className={`glass-panel p-4 rounded-xl border border-white/50 flex items-center justify-between ${editingProjectId === p.id ? 'ring-2 ring-primary-500' : ''}`}>
                         <div className="flex items-center gap-4">{p.images && p.images[0] && <img src={p.images[0]} className="w-12 h-12 rounded-lg object-cover" alt="" />}<div><h4 className="font-bold text-navy-900">{p.title}</h4><span className="text-xs text-slate-500 uppercase tracking-wider">{p.category}</span></div></div>
                         <div className="flex gap-2"><button onClick={() => handleEditProject(p)} className="p-2 text-primary-500 hover:bg-primary-50 rounded-lg"><Pencil className="w-5 h-5" /></button><button onClick={() => handleDeleteProject(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button></div>
                     </div>
                 ))}
            </div>
        </div>
      )}

      {/* Blog */}
      {activeTab === 'blog' && (
        <div className="space-y-6">
            <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-navy-900 flex items-center"><BookOpen className="w-5 h-5 mr-2 text-primary-600" /> {editingPostId ? t('editArticle') : t('newArticle')}</h2>
                    {editingPostId && <button onClick={handleCancelEditPost} className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-600 px-3 py-1 rounded-full transition-colors">{t('cancelEdit')}</button>}
                 </div>
                 <form onSubmit={handleAddBlogPost} className="space-y-6">
                     <div className="grid md:grid-cols-2 gap-6">
                         <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('articleTitle')} (EN)</label><input type="text" required value={newPost.title} onChange={e => setNewPost({...newPost, title: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-primary-500 outline-none" /></div>
                         <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('articleTitle')} (AR)</label><input type="text" dir="rtl" value={newPost.titleAr || ''} onChange={e => setNewPost({...newPost, titleAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="عنوان المقال" /></div>
                     </div>
                     <div className="grid md:grid-cols-2 gap-6">
                         <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('shortExcerpt')} (EN)</label><textarea required value={newPost.excerpt} onChange={e => setNewPost({...newPost, excerpt: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-primary-500 outline-none" /></div>
                         <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('shortExcerpt')} (AR)</label><textarea dir="rtl" value={newPost.excerptAr || ''} onChange={e => setNewPost({...newPost, excerptAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-emerald-500 outline-none" placeholder="مقتطف قصير" /></div>
                     </div>
                     <div className="grid md:grid-cols-2 gap-6">
                         <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('fullContent')} (EN)</label><textarea required value={newPost.content} onChange={e => setNewPost({...newPost, content: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 h-64 font-mono text-sm resize-none focus:border-primary-500 outline-none" /></div>
                         <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('fullContent')} (AR)</label><textarea dir="rtl" value={newPost.contentAr || ''} onChange={e => setNewPost({...newPost, contentAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 h-64 font-mono text-sm resize-none focus:border-emerald-500 outline-none" placeholder="المحتوى الكامل" /></div>
                     </div>
                     <div className="grid md:grid-cols-2 gap-6">
                         <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('tagsLabel')}</label><input type="text" value={newPost.tags} onChange={e => setNewPost({...newPost, tags: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-primary-500 outline-none" /></div>
                         <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('readTime')}</label><input type="text" value={newPost.readTime} onChange={e => setNewPost({...newPost, readTime: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-primary-500 outline-none" /></div>
                     </div>
                     <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-8 hover:bg-slate-50 transition-colors text-center cursor-pointer group">
                        <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setBlogFile(e.target.files?.[0] || null)} />
                        <div className="flex flex-col items-center"><ImageIcon className="w-10 h-10 text-slate-300 group-hover:text-primary-500 mb-2" /><span className="text-slate-500 font-bold">{blogFile ? blogFile.name : (editingPostId ? t('uploadNewCover') : t('uploadCover'))}</span></div>
                    </div>
                    <button type="submit" disabled={isUploading} className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl hover:bg-primary-500 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed">
                         {isUploading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /><span>{t('processing')}</span></> : <><Save className="w-5 h-5 mr-2" /> {editingPostId ? t('updateArticle') : t('publishArticle')}</>}
                    </button>
                 </form>
            </div>
            <div className="grid gap-4">
                 <h3 className="font-bold text-white text-lg mt-8 mb-4">{t('publishedArticles')}</h3>
                 {blogPosts.map(post => (
                     <div key={post.id} className={`glass-panel p-4 rounded-xl border border-white/50 flex items-center justify-between ${editingPostId === post.id ? 'ring-2 ring-primary-500' : ''}`}>
                         <div className="flex items-center gap-4">{post.image && <img src={post.image} className="w-12 h-12 rounded-lg object-cover" alt="" />}<div><h4 className="font-bold text-navy-900">{post.title}</h4><span className="text-xs text-slate-500">{post.date}</span></div></div>
                         <div className="flex gap-2"><button onClick={() => handleEditPost(post)} className="p-2 text-primary-500 hover:bg-primary-50 rounded-lg"><Pencil className="w-5 h-5" /></button><button onClick={() => handleDeletePost(post.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button></div>
                     </div>
                 ))}
            </div>
        </div>
      )}

      {/* Designs */}
      {activeTab === 'designs' && (
        <div className="space-y-6">
            <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-navy-900 flex items-center"><Palette className="w-5 h-5 mr-2 text-primary-600" /> {editingDesignId ? t('editDesignMetadata') : t('designGalleryManager')}</h2>
                    {editingDesignId && <button onClick={handleCancelEditDesign} className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-600 px-3 py-1 rounded-full transition-colors">{t('cancelEdit')}</button>}
                </div>
                
                {/* Categories Management */}
                {!editingDesignId && (
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 mb-8">
                        <h3 className="font-bold text-navy-900 mb-4 text-sm uppercase tracking-wider">{t('manageCategories')}</h3>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {designCategories.map(cat => (
                                <div key={cat.id} className={`flex items-center px-3 py-1.5 rounded-lg border text-sm ${cat.isVisible ? 'bg-white border-slate-200 text-slate-700' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
                                    <span className="mr-2 font-bold">{cat.name}</span>
                                    <button onClick={() => handleToggleCategory(cat.id, cat.isVisible)} className={`mr-2 p-1 rounded-full ${cat.isVisible ? 'text-emerald-500 bg-emerald-50' : 'text-slate-400 bg-slate-200'}`}>{cat.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}</button>
                                    <button onClick={() => handleDeleteCategory(cat.id)} className="text-red-400 hover:text-red-600"><X className="w-3 h-3" /></button>
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleAddCategory} className="flex flex-col md:flex-row gap-2">
                            <input type="text" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} placeholder={t('categoryName') + " (EN)"} className="flex-1 bg-white border border-slate-200 rounded-lg p-2 text-sm outline-none focus:border-primary-500" />
                            <input type="text" dir="rtl" value={newCategoryNameAr} onChange={e => setNewCategoryNameAr(e.target.value)} placeholder={t('categoryName') + " (AR)"} className="flex-1 bg-white border border-slate-200 rounded-lg p-2 text-sm outline-none focus:border-primary-500" />
                            <button type="submit" className="bg-navy-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-navy-800 transition-colors">{t('addCategory')}</button>
                        </form>
                    </div>
                )}

                {/* Upload/Edit Design */}
                <form onSubmit={handleUploadDesign} className="space-y-6 border-t border-slate-200 pt-6">
                    <div className="grid md:grid-cols-2 gap-6">
                        <CustomSelect label="Category" value={newDesign.categoryId} onChange={(val) => setNewDesign({...newDesign, categoryId: val})} options={designCategories.map(c => ({ value: c.id, label: c.name }))} placeholder="Select Category" />
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('designTitle')} (EN)</label><input type="text" value={newDesign.title} onChange={e => setNewDesign({...newDesign, title: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-primary-500 outline-none" /></div>
                        <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('designTitle')} (AR)</label><input type="text" dir="rtl" value={newDesign.titleAr || ''} onChange={e => setNewDesign({...newDesign, titleAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="عنوان التصميم" /></div>
                    </div>
                    {!editingDesignId && (
                        <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-8 hover:bg-slate-50 transition-colors text-center cursor-pointer group">
                            <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setDesignFile(e.target.files?.[0] || null)} />
                            <div className="flex flex-col items-center"><UploadCloud className="w-10 h-10 text-slate-300 group-hover:text-primary-500 mb-2" /><span className="text-slate-500 font-bold">{designFile ? designFile.name : t('dropImage')}</span></div>
                        </div>
                    )}
                    <button type="submit" disabled={isUploading} className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl hover:bg-primary-500 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed">
                         {isUploading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /><span>{t('processing')}</span></> : <><Plus className="w-5 h-5 mr-2" /> {editingDesignId ? t('updateDesign') : t('uploadDesign')}</>}
                    </button>
                </form>
            </div>
            
            {/* Design List Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {designItems.map(item => (
                    <div key={item.id} className={`group relative aspect-square rounded-xl overflow-hidden shadow-md ${editingDesignId === item.id ? 'ring-4 ring-primary-500' : ''}`}>
                        <ImageWithLoader src={item.imageUrl} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <button onClick={() => handleEditDesign(item)} className="bg-white text-primary-600 p-2 rounded-full hover:bg-primary-50 transition-colors" title="Edit Info"><Pencil className="w-5 h-5" /></button>
                            <button onClick={() => handleDeleteDesign(item.id)} className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors" title="Delete"><Trash2 className="w-5 h-5" /></button>
                        </div>
                        <div className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] px-2 py-1 rounded">{designCategories.find(c => c.id === item.categoryId)?.name || 'Unknown'}</div>
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* Videos */}
      {activeTab === 'videos' && (
         <div className="space-y-6">
             <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-navy-900 flex items-center"><Film className="w-5 h-5 mr-2 text-red-600" /> {editingVideoId ? t('editVideo') : t('addVideo')}</h2>
                    {editingVideoId && <button onClick={handleCancelEditVideo} className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-600 px-3 py-1 rounded-full transition-colors">{t('cancelEdit')}</button>}
                 </div>
                 <form onSubmit={handleAddVideo} className="space-y-6">
                     <div className="grid md:grid-cols-2 gap-6">
                         <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('videoTitle')} (EN)</label><input type="text" required value={newVideo.title} onChange={e => setNewVideo({...newVideo, title: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-red-500 outline-none" /></div>
                         <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('videoTitle')} (AR)</label><input type="text" dir="rtl" value={newVideo.titleAr || ''} onChange={e => setNewVideo({...newVideo, titleAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="عنوان الفيديو" /></div>
                     </div>
                     <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('videoSourceType')}</label><div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200"><button type="button" onClick={() => setVideoSourceType('link')} className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center transition-all ${videoSourceType === 'link' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900'}`}><Youtube className="w-4 h-4 mr-2" /> {t('externalLink')}</button><button type="button" onClick={() => setVideoSourceType('upload')} className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center transition-all ${videoSourceType === 'upload' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900'}`}><HardDrive className="w-4 h-4 mr-2" /> {t('uploadFile')}</button></div></div>
                     <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('aspectRatio')}</label>
                        <div className="grid grid-cols-3 gap-3">
                            {['horizontal', 'vertical', 'square'].map((ratio: any) => (
                                <button key={ratio} type="button" onClick={() => setNewVideo({...newVideo, aspectRatio: ratio})} className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${newVideo.aspectRatio === ratio ? 'bg-red-50 border-red-500 text-red-600' : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'}`}>
                                    <Monitor className="w-6 h-6 mb-1" /><span className="text-xs font-bold">{ratio}</span>
                                </button>
                            ))}
                        </div>
                     </div>
                     {videoSourceType === 'link' ? (
                         <div className="grid md:grid-cols-2 gap-6">
                             <div><CustomSelect label={t('platform')} value={newVideo.platform} onChange={(val) => setNewVideo({...newVideo, platform: val as any})} options={[{ value: 'youtube', label: 'YouTube', icon: Youtube }, { value: 'vimeo', label: 'Vimeo', icon: Video }, { value: 'facebook', label: 'Facebook', icon: Video }]} /></div>
                             <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('videoUrlLabel')}</label><input type="url" required={videoSourceType === 'link'} value={newVideo.url} onChange={e => setNewVideo({...newVideo, url: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-red-500 outline-none font-mono text-sm" placeholder="https://..." /></div>
                         </div>
                     ) : (
                         <div className="relative border-2 border-dashed border-red-200 bg-red-50/50 rounded-2xl p-8 hover:bg-red-50 transition-colors text-center cursor-pointer group">
                            <input type="file" accept="video/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setVideoFile(e.target.files?.[0] || null)} />
                            <div className="flex flex-col items-center"><Film className="w-10 h-10 text-red-300 group-hover:text-red-500 mb-2" /><span className="text-red-800 font-bold">{videoFile ? videoFile.name : (editingVideoId ? t('uploadNewCover') : t('dropVideo'))}</span></div>
                        </div>
                     )}
                     <div className="grid md:grid-cols-2 gap-6">
                        <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('videoDesc')} (EN)</label><textarea required value={newVideo.description} onChange={e => setNewVideo({...newVideo, description: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-red-500 outline-none" /></div>
                        <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('videoDesc')} (AR)</label><textarea dir="rtl" value={newVideo.descriptionAr || ''} onChange={e => setNewVideo({...newVideo, descriptionAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-emerald-500 outline-none" placeholder="وصف الفيديو" /></div>
                     </div>
                     <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-6 hover:bg-slate-50 transition-colors text-center cursor-pointer group">
                        <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setVideoThumb(e.target.files?.[0] || null)} />
                        <div className="flex flex-col items-center"><ImageIcon className="w-8 h-8 text-slate-300 group-hover:text-red-500 mb-2" /><span className="text-slate-500 font-bold text-sm">{videoThumb ? videoThumb.name : (editingVideoId ? t('updateHeroImage') : t('uploadThumbnail'))}</span></div>
                    </div>
                    <button type="submit" disabled={isUploading} className="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-500 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed">
                         {isUploading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /><span>{t('processing')}</span></> : <><Plus className="w-5 h-5 mr-2" /> {editingVideoId ? t('updateProject') : t('publishProject')}</>}
                    </button>
                 </form>
             </div>
             <div className="grid gap-4">
                 <h3 className="font-bold text-white text-lg mt-8 mb-4">{t('videoGallery')}</h3>
                 {videos.map(v => (
                     <div key={v.id} className={`glass-panel p-4 rounded-xl border border-white/50 flex items-center justify-between ${editingVideoId === v.id ? 'ring-2 ring-red-500' : ''}`}>
                         <div className="flex items-center gap-4">
                             <div className="w-16 h-12 bg-black rounded-lg overflow-hidden relative border border-white/10">{v.thumbnail ? <img src={v.thumbnail} className="w-full h-full object-cover opacity-80" alt="" /> : <div className="w-full h-full bg-slate-800 flex items-center justify-center"><Film className="w-6 h-6 text-slate-600" /></div>}</div>
                             <div><h4 className="font-bold text-navy-900 line-clamp-1">{v.title}</h4></div>
                         </div>
                         <div className="flex gap-2"><button onClick={() => handleEditVideo(v)} className="p-2 text-primary-500 hover:bg-primary-50 rounded-lg"><Pencil className="w-5 h-5" /></button><button onClick={() => handleDeleteVideo(v.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button></div>
                     </div>
                 ))}
            </div>
         </div>
      )}

      {/* Courses Tab */}
      {activeTab === 'courses' && (
         <div className="space-y-6">
             <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-navy-900 flex items-center"><GraduationCap className="w-5 h-5 mr-2 text-emerald-600" /> {editingCourseId ? t('editCourse') : t('addCourse')}</h2>
                    {editingCourseId && <button onClick={handleCancelEditCourse} className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-600 px-3 py-1 rounded-full transition-colors">{t('cancelEdit')}</button>}
                 </div>

                 {editingCourseId ? (
                     <div className="mb-6">
                         <div className="flex space-x-2 border-b border-slate-200 mb-6">
                             <button onClick={() => setActiveCourseTab('info')} className={`px-4 py-2 text-sm font-bold border-b-2 transition-colors ${activeCourseTab === 'info' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-navy-900'}`}>{t('courseDetails')}</button>
                             <button onClick={() => setActiveCourseTab('curriculum')} className={`px-4 py-2 text-sm font-bold border-b-2 transition-colors ${activeCourseTab === 'curriculum' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-navy-900'}`}>{t('curriculum')}</button>
                         </div>

                         {activeCourseTab === 'info' ? (
                             <form onSubmit={handleAddCourse} className="space-y-6">
                                 {/* Same Info Form as before */}
                                 <div className="grid md:grid-cols-2 gap-6">
                                     <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('courseTitle') || "Course Title"} (EN)</label><input type="text" required value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" /></div>
                                     <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('courseTitle') || "Course Title"} (AR)</label><input type="text" dir="rtl" value={newCourse.titleAr || ''} onChange={e => setNewCourse({...newCourse, titleAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="عنوان الكورس" /></div>
                                 </div>
                                 <div className="grid md:grid-cols-2 gap-6">
                                     <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('priceString')} (EN)</label><input type="text" required value={newCourse.price} onChange={e => setNewCourse({...newCourse, price: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" /></div>
                                     <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('priceString')} (AR)</label><input type="text" dir="rtl" value={newCourse.priceAr || ''} onChange={e => setNewCourse({...newCourse, priceAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="السعر" /></div>
                                 </div>
                                 <div className="grid md:grid-cols-2 gap-6">
                                     <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('duration')}</label><input type="text" required value={newCourse.duration} onChange={e => setNewCourse({...newCourse, duration: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="e.g. 5 hours" /></div>
                                     <div>
                                        <CustomSelect 
                                          label={t('level')}
                                          value={newCourse.level} 
                                          onChange={(val) => setNewCourse({...newCourse, level: val as any})} 
                                          options={[{ value: 'Beginner', label: 'Beginner' }, { value: 'Intermediate', label: 'Intermediate' }, { value: 'Advanced', label: 'Advanced' }]} 
                                        />
                                     </div>
                                 </div>
                                 <div className="grid md:grid-cols-2 gap-6">
                                    <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('description')} (EN)</label><textarea required value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-emerald-500 outline-none" /></div>
                                    <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('description')} (AR)</label><textarea dir="rtl" value={newCourse.descriptionAr || ''} onChange={e => setNewCourse({...newCourse, descriptionAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-emerald-500 outline-none" placeholder="وصف الكورس" /></div>
                                 </div>
                                 <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('enrollLink')}</label>
                                    <input type="url" value={newCourse.enrollLink} onChange={e => setNewCourse({...newCourse, enrollLink: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="https://..." />
                                 </div>
                                 <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-6 hover:bg-slate-50 transition-colors text-center cursor-pointer group">
                                    <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setCourseFile(e.target.files?.[0] || null)} />
                                    <div className="flex flex-col items-center"><ImageIcon className="w-8 h-8 text-slate-300 group-hover:text-emerald-500 mb-2" /><span className="text-slate-500 font-bold text-sm">{courseFile ? courseFile.name : (editingCourseId ? t('updateHeroImage') : t('uploadThumbnail'))}</span></div>
                                </div>
                                <button type="submit" disabled={isUploading} className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-500 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed">
                                     {isUploading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /><span>{t('processing')}</span></> : <><Save className="w-5 h-5 mr-2" /> {t('updateCourse')}</>}
                                </button>
                             </form>
                         ) : (
                             <div className="space-y-6">
                                 {/* Curriculum Management */}
                                 <div className="flex gap-4 mb-6">
                                     <button onClick={() => setCurriculumView('list')} className={`px-4 py-2 rounded-lg text-sm font-bold border transition-colors ${curriculumView === 'list' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600'}`}>{t('manageCurriculum')}</button>
                                     <button onClick={() => setCurriculumView('addLesson')} className={`px-4 py-2 rounded-lg text-sm font-bold border transition-colors ${curriculumView === 'addLesson' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600'}`}><Plus className="w-4 h-4 mr-1 inline" /> {t('addLesson')}</button>
                                     <button onClick={() => setCurriculumView('addQuiz')} className={`px-4 py-2 rounded-lg text-sm font-bold border transition-colors ${curriculumView === 'addQuiz' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600'}`}><HelpCircle className="w-4 h-4 mr-1 inline" /> {t('addQuiz')}</button>
                                 </div>

                                 {curriculumView === 'list' && (
                                     <div className="space-y-3">
                                         {curriculumItems.length === 0 ? <p className="text-slate-500 text-center italic py-8">{t('noCurriculum')}</p> : 
                                            curriculumItems.map((item, idx) => (
                                             <div key={item.id} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl">
                                                 <div className="flex items-center gap-3">
                                                     <span className="bg-slate-100 text-slate-500 w-6 h-6 flex items-center justify-center rounded-full text-xs font-mono">{idx + 1}</span>
                                                     {item.type === 'lesson' ? <PlayCircle className="w-5 h-5 text-emerald-600" /> : <FileQuestion className="w-5 h-5 text-amber-500" />}
                                                     <div>
                                                         <div className="font-bold text-navy-900">{item.title}</div>
                                                         <div className="text-xs text-slate-500">
                                                             {item.type === 'lesson' ? `Lesson • ${item.duration}` : `Quiz • ${item.questions?.length} Questions`}
                                                             {item.attachments && item.attachments.length > 0 && <span className="ml-2 text-primary-600">• {item.attachments.length} files</span>}
                                                         </div>
                                                     </div>
                                                 </div>
                                                 <button onClick={() => handleDeleteCurriculumItem(item.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-lg hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                                             </div>
                                         ))}
                                     </div>
                                 )}

                                 {curriculumView === 'addLesson' && (
                                     <form onSubmit={handleAddLesson} className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-4">
                                         <h3 className="font-bold text-navy-900">{t('addLesson')}</h3>
                                         <div className="grid md:grid-cols-2 gap-4">
                                             <input type="text" placeholder={t('lessonTitle') + " (EN)"} value={newLesson.title} onChange={e => setNewLesson({...newLesson, title: e.target.value})} className="p-3 rounded-lg border border-slate-200 w-full outline-none focus:border-emerald-500" required />
                                             <input type="text" dir="rtl" placeholder={t('lessonTitle') + " (AR)"} value={newLesson.titleAr || ''} onChange={e => setNewLesson({...newLesson, titleAr: e.target.value})} className="p-3 rounded-lg border border-slate-200 w-full outline-none focus:border-emerald-500" />
                                         </div>
                                         <input type="url" placeholder={t('videoUrl')} value={newLesson.videoUrl} onChange={e => setNewLesson({...newLesson, videoUrl: e.target.value})} className="p-3 rounded-lg border border-slate-200 w-full outline-none focus:border-emerald-500" />
                                         <input type="text" placeholder={t('duration')} value={newLesson.duration} onChange={e => setNewLesson({...newLesson, duration: e.target.value})} className="p-3 rounded-lg border border-slate-200 w-full outline-none focus:border-emerald-500" />
                                         
                                         {/* Attachments Section */}
                                         <div className="border-t border-slate-200 pt-4">
                                             <h4 className="text-sm font-bold text-slate-700 mb-2">{t('attachments')}</h4>
                                             {lessonAttachments.length > 0 && (
                                                 <ul className="mb-3 space-y-1">
                                                     {lessonAttachments.map((file, idx) => (
                                                         <li key={idx} className="flex justify-between items-center bg-white p-2 rounded text-xs border border-slate-200">
                                                             <span className="truncate max-w-[200px]">{file.name}</span>
                                                             <button type="button" onClick={() => handleRemoveAttachment(idx)} className="text-red-500 hover:text-red-700"><X className="w-3 h-3" /></button>
                                                         </li>
                                                     ))}
                                                 </ul>
                                             )}
                                             <div className="relative">
                                                 <input 
                                                    type="file" 
                                                    accept=".pdf,.doc,.docx" 
                                                    onChange={handleAttachmentUpload}
                                                    disabled={isUploadingAttachment}
                                                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                                                 />
                                                 <button type="button" className="flex items-center text-xs font-bold text-primary-600 hover:text-primary-700">
                                                     {isUploadingAttachment ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Plus className="w-3 h-3 mr-1" />}
                                                     {t('addAttachment')}
                                                 </button>
                                             </div>
                                         </div>

                                         <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-3 rounded-lg hover:bg-emerald-700">{t('add')}</button>
                                     </form>
                                 )}

                                 {curriculumView === 'addQuiz' && (
                                     <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-4">
                                         <h3 className="font-bold text-navy-900">{t('addQuiz')}</h3>
                                         <div className="grid md:grid-cols-2 gap-4">
                                             <input type="text" placeholder={t('quizTitle') + " (EN)"} value={newQuiz.title} onChange={e => setNewQuiz({...newQuiz, title: e.target.value})} className="p-3 rounded-lg border border-slate-200 w-full outline-none focus:border-emerald-500" />
                                             <input type="text" dir="rtl" placeholder={t('quizTitle') + " (AR)"} value={newQuiz.titleAr || ''} onChange={e => setNewQuiz({...newQuiz, titleAr: e.target.value})} className="p-3 rounded-lg border border-slate-200 w-full outline-none focus:border-emerald-500" />
                                         </div>
                                         
                                         {/* Question Adder */}
                                         <div className="bg-white p-4 rounded-lg border border-slate-200">
                                             <h4 className="text-sm font-bold mb-2">{t('addQuestion')}</h4>
                                             <input type="text" placeholder={t('question')} value={currentQuestion.question} onChange={e => setCurrentQuestion({...currentQuestion, question: e.target.value})} className="p-2 mb-2 w-full border rounded text-sm" />
                                             <div className="grid grid-cols-2 gap-2 mb-2">
                                                 {currentQuestion.options.map((opt, i) => (
                                                     <input key={i} type="text" placeholder={`${t('option')} ${i+1}`} value={opt} onChange={e => {
                                                         const newOpts = [...currentQuestion.options];
                                                         newOpts[i] = e.target.value;
                                                         setCurrentQuestion({...currentQuestion, options: newOpts});
                                                     }} className="p-2 border rounded text-sm" />
                                                 ))}
                                             </div>
                                             <select value={currentQuestion.correctIndex} onChange={e => setCurrentQuestion({...currentQuestion, correctIndex: Number(e.target.value)})} className="p-2 w-full border rounded text-sm mb-2">
                                                 {currentQuestion.options.map((_, i) => <option key={i} value={i}>{t('correctAnswer')}: {t('option')} {i+1}</option>)}
                                             </select>
                                             <button type="button" onClick={handleAddQuestion} className="w-full bg-slate-200 text-slate-700 py-2 rounded text-sm font-bold hover:bg-slate-300">{t('addQuestion')}</button>
                                         </div>

                                         <div className="space-y-2">
                                             {newQuiz.questions.map((q, i) => (
                                                 <div key={i} className="text-xs bg-white p-2 rounded border border-slate-100 flex justify-between">
                                                     <span>{i+1}. {q.question}</span>
                                                     <span className="font-mono text-slate-400">({q.options.length} opts)</span>
                                                 </div>
                                             ))}
                                         </div>

                                         <button type="button" onClick={handleAddQuiz} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-lg hover:bg-emerald-700">{t('add')}</button>
                                     </div>
                                 )}
                             </div>
                         )}
                     </div>
                 ) : (
                     <form onSubmit={handleAddCourse} className="space-y-6">
                         {/* Same CREATE form fields as before */}
                         <div className="grid md:grid-cols-2 gap-6">
                             <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('courseTitle') || "Course Title"} (EN)</label><input type="text" required value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" /></div>
                             <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('courseTitle') || "Course Title"} (AR)</label><input type="text" dir="rtl" value={newCourse.titleAr || ''} onChange={e => setNewCourse({...newCourse, titleAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="عنوان الكورس" /></div>
                         </div>
                         <div className="grid md:grid-cols-2 gap-6">
                             <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('priceString')} (EN)</label><input type="text" required value={newCourse.price} onChange={e => setNewCourse({...newCourse, price: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" /></div>
                             <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('priceString')} (AR)</label><input type="text" dir="rtl" value={newCourse.priceAr || ''} onChange={e => setNewCourse({...newCourse, priceAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="السعر" /></div>
                         </div>
                         <div className="grid md:grid-cols-2 gap-6">
                             <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('duration')}</label><input type="text" required value={newCourse.duration} onChange={e => setNewCourse({...newCourse, duration: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="e.g. 5 hours" /></div>
                             <div>
                                <CustomSelect 
                                  label={t('level')}
                                  value={newCourse.level} 
                                  onChange={(val) => setNewCourse({...newCourse, level: val as any})} 
                                  options={[{ value: 'Beginner', label: 'Beginner' }, { value: 'Intermediate', label: 'Intermediate' }, { value: 'Advanced', label: 'Advanced' }]} 
                                />
                             </div>
                         </div>
                         <div className="grid md:grid-cols-2 gap-6">
                            <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('description')} (EN)</label><textarea required value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-emerald-500 outline-none" /></div>
                            <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('description')} (AR)</label><textarea dir="rtl" value={newCourse.descriptionAr || ''} onChange={e => setNewCourse({...newCourse, descriptionAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 h-24 resize-none focus:border-emerald-500 outline-none" placeholder="وصف الكورس" /></div>
                         </div>
                         <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('enrollLink')}</label>
                            <input type="url" value={newCourse.enrollLink} onChange={e => setNewCourse({...newCourse, enrollLink: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 focus:border-emerald-500 outline-none" placeholder="https://..." />
                         </div>
                         <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-6 hover:bg-slate-50 transition-colors text-center cursor-pointer group">
                            <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setCourseFile(e.target.files?.[0] || null)} />
                            <div className="flex flex-col items-center"><ImageIcon className="w-8 h-8 text-slate-300 group-hover:text-emerald-500 mb-2" /><span className="text-slate-500 font-bold text-sm">{courseFile ? courseFile.name : t('uploadThumbnail')}</span></div>
                        </div>
                        <div className="bg-amber-50 text-amber-800 text-xs p-3 rounded-lg flex items-center border border-amber-200"><AlertTriangle className="w-4 h-4 mr-2" /> {t('saveCourseFirst')}</div>
                        <button type="submit" disabled={isUploading} className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-500 transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed">
                             {isUploading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /><span>{t('processing')}</span></> : <><Plus className="w-5 h-5 mr-2" /> {t('addCourse')}</>}
                        </button>
                     </form>
                 )}
             </div>
             <div className="grid gap-4">
                 <h3 className="font-bold text-white text-lg mt-8 mb-4">{t('coursesTitle')}</h3>
                 {courses.map(c => (
                     <div key={c.id} className={`glass-panel p-4 rounded-xl border border-white/50 flex items-center justify-between ${editingCourseId === c.id ? 'ring-2 ring-emerald-500' : ''}`}>
                         <div className="flex items-center gap-4">
                             <div className="w-16 h-12 bg-black rounded-lg overflow-hidden relative border border-white/10">{c.thumbnail ? <img src={c.thumbnail} className="w-full h-full object-cover opacity-80" alt="" /> : <div className="w-full h-full bg-slate-800 flex items-center justify-center"><GraduationCap className="w-6 h-6 text-slate-600" /></div>}</div>
                             <div><h4 className="font-bold text-navy-900 line-clamp-1">{c.title}</h4><span className="text-xs text-slate-500">{c.price}</span></div>
                         </div>
                         <div className="flex gap-2"><button onClick={() => handleEditCourse(c)} className="p-2 text-primary-500 hover:bg-primary-50 rounded-lg"><Pencil className="w-5 h-5" /></button><button onClick={() => handleDeleteCourse(c.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5" /></button></div>
                     </div>
                 ))}
            </div>
         </div>
      )}

      {/* ... (Comments, Settings, Profile tabs remain the same) ... */}
      {/* Include previous tabs content for comments, settings, profile */}
      {activeTab === 'comments' && (
        <div className="space-y-6">
            <div className="flex gap-4 mb-6">
                <button onClick={() => setModerationView('pending')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${moderationView === 'pending' ? 'bg-white text-navy-900 shadow-md' : 'text-white/60 hover:text-white bg-white/5'}`}>{t('pendingReview')} ({totalPending})</button>
                <button onClick={() => setModerationView('active')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${moderationView === 'active' ? 'bg-white text-navy-900 shadow-md' : 'text-white/60 hover:text-white bg-white/5'}`}>{t('approvedContent')}</button>
            </div>
            {/* ... Content of Moderation ... */}
            {moderationView === 'pending' ? (
                <>
                    {pendingTestimonials.length > 0 && (
                        <div className="glass-panel p-6 rounded-2xl border border-yellow-500/30 bg-yellow-500/5 mb-6 animate-in slide-in-from-bottom-2">
                             <h3 className="text-lg font-bold text-white mb-4 flex items-center"><Quote className="w-5 h-5 mr-2 text-yellow-500" /> {t('pendingReviews')}</h3>
                             <div className="space-y-4">
                                 {pendingTestimonials.map(t => (
                                     <div key={t.id} className="bg-slate-800/80 p-4 rounded-xl border border-white/10 flex flex-col md:flex-row gap-4 items-start justify-between">
                                         <div><div className="flex items-center gap-2 mb-2"><span className="font-bold text-white">{t.userName}</span><span className="text-xs text-slate-400 bg-slate-700 px-2 py-0.5 rounded-full">{new Date(t.timestamp).toLocaleDateString()}</span><div className="flex text-amber-400">{[...Array(t.rating || 5)].map((_, i) => <span key={i} className="text-[10px]">★</span>)}</div></div><p className="text-slate-300 text-sm italic">"{t.text}"</p></div>
                                         <div className="flex gap-2"><button onClick={() => handleApproveTestimonial(t.id)} className="p-2 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-lg transition-colors"><Check className="w-5 h-5" /></button><button onClick={() => handleRejectTestimonial(t.id)} className="p-2 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-colors"><X className="w-5 h-5" /></button></div>
                                     </div>
                                 ))}
                             </div>
                        </div>
                    )}
                    {pendingComments.length > 0 ? (
                        <div className="glass-panel p-6 rounded-2xl border border-white/50 animate-in slide-in-from-bottom-2">
                             <h3 className="text-lg font-bold text-navy-900 mb-4 flex items-center"><MessageSquare className="w-5 h-5 mr-2 text-primary-600" /> {t('pendingComments')}</h3>
                             <div className="space-y-4">
                                 {pendingComments.map(c => (
                                     <div key={c.id} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-4 items-start justify-between">
                                         <div><div className="flex items-center gap-2 mb-2"><span className="font-bold text-navy-900">{c.userName}</span><span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{new Date(c.timestamp).toLocaleDateString()}</span></div><p className="text-slate-700 text-sm">{c.text}</p></div>
                                         <div className="flex gap-2"><button onClick={() => handleApproveComment(c.id)} className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white rounded-lg transition-colors border border-emerald-100"><Check className="w-5 h-5" /></button><button onClick={() => handleRejectComment(c.id)} className="p-2 bg-red-50 text-red-600 hover:bg-red-500 hover:text-white rounded-lg transition-colors border border-red-100"><X className="w-5 h-5" /></button></div>
                                     </div>
                                 ))}
                             </div>
                        </div>
                    ) : (pendingTestimonials.length === 0 && <div className="text-center py-12 text-slate-400 bg-white/5 rounded-2xl border border-dashed border-white/10"><ShieldCheck className="w-12 h-12 mx-auto mb-3 opacity-50" /><p>{t('allClear')}</p></div>)}
                </>
            ) : (
                <div className="space-y-8 animate-in fade-in">
                    <div className="glass-panel p-6 rounded-2xl border border-white/50"><h3 className="text-lg font-bold text-navy-900 mb-4">{t('approvedReviews')}</h3><div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">{approvedTestimonials.map(t => (<div key={t.id} className="bg-slate-50 p-3 rounded-lg flex justify-between items-center text-sm"><div className="flex-1"><div className="font-bold text-navy-900">{t.userName} <span className="text-amber-500">★{t.rating}</span></div><div className="text-slate-600 truncate">{t.text}</div></div><button onClick={() => handleDeleteApprovedTestimonial(t.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 className="w-4 h-4" /></button></div>))}</div></div>
                    <div className="glass-panel p-6 rounded-2xl border border-white/50"><h3 className="text-lg font-bold text-navy-900 mb-4">{t('approvedComments')}</h3><div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">{approvedComments.map(c => (<div key={c.id} className="bg-slate-50 p-3 rounded-lg flex justify-between items-center text-sm"><div className="flex-1"><div className="font-bold text-navy-900">{c.userName}</div><div className="text-slate-600 truncate">{c.text}</div></div><button onClick={() => handleDeleteApprovedComment(c.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 className="w-4 h-4" /></button></div>))}</div></div>
                </div>
            )}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-xl font-bold text-navy-900 mb-6 flex items-center"><Settings className="w-5 h-5 mr-2 text-primary-600" /> {t('globalConfig')}</h2>
            <form onSubmit={handleUpdateSettings} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                    <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('heroTitleLabel')} (EN)</label><input type="text" value={settingsForm.heroTitle} onChange={e => setSettingsForm({...settingsForm, heroTitle: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 outline-none focus:border-primary-500" /></div>
                    <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('heroTitleLabel')} (AR)</label><input type="text" dir="rtl" value={settingsForm.heroTitleAr || ''} onChange={e => setSettingsForm({...settingsForm, heroTitleAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 outline-none focus:border-emerald-500" placeholder="العنوان الرئيسي" /></div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                    <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('heroSubtitleLabel')} (EN)</label><input type="text" value={settingsForm.heroSubtitle} onChange={e => setSettingsForm({...settingsForm, heroSubtitle: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 outline-none focus:border-primary-500" /></div>
                    <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('heroSubtitleLabel')} (AR)</label><input type="text" dir="rtl" value={settingsForm.heroSubtitleAr || ''} onChange={e => setSettingsForm({...settingsForm, heroSubtitleAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 outline-none focus:border-emerald-500" placeholder="العنوان الفرعي" /></div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                    <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('bioLabel')} (EN)</label><textarea value={settingsForm.bio} onChange={e => setSettingsForm({...settingsForm, bio: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-navy-900 h-32 resize-none outline-none focus:border-primary-500" /></div>
                    <div><label className="block text-xs font-bold text-emerald-600 uppercase mb-2">{t('bioLabel')} (AR)</label><textarea dir="rtl" value={settingsForm.bioAr || ''} onChange={e => setSettingsForm({...settingsForm, bioAr: e.target.value})} className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-navy-900 h-32 resize-none outline-none focus:border-emerald-500" placeholder="النبذة التعريفية" /></div>
                </div>
                
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <h3 className="font-bold text-navy-900 mb-4 text-sm uppercase tracking-wider">{t('contactSocial')}</h3>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <input type="text" placeholder={t('phoneLabel')} value={settingsForm.contactInfo?.phone || ''} onChange={e => setSettingsForm({...settingsForm, contactInfo: {...settingsForm.contactInfo, phone: e.target.value}})} className="bg-white border border-slate-200 rounded-lg p-3 text-sm" />
                        <input type="email" placeholder={t('emailAddress')} value={settingsForm.email || ''} onChange={e => setSettingsForm({...settingsForm, email: e.target.value})} className="bg-white border border-slate-200 rounded-lg p-3 text-sm" />
                    </div>
                    <div className="mb-4 relative"><MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" /><input type="text" placeholder={t('addressPlaceholder')} value={settingsForm.contactInfo?.address || ''} onChange={e => setSettingsForm({...settingsForm, contactInfo: {...settingsForm.contactInfo, address: e.target.value}})} className="w-full bg-white border border-slate-200 rounded-lg p-3 pl-10 text-sm" /></div>
                    <div className="grid md:grid-cols-2 gap-4">
                        {socialKeys.map(key => (
                            <div key={key} className="flex items-center"><span className="w-24 text-xs font-bold text-slate-500 uppercase">{key}</span><input type="text" value={(settingsForm.socialLinks as any)[key]?.url || ''} onChange={e => setSettingsForm({...settingsForm, socialLinks: {...settingsForm.socialLinks, [key]: { visible: true, url: e.target.value }}})} className="flex-1 bg-white border border-slate-200 rounded-lg p-2 text-sm outline-none focus:border-primary-500" placeholder="https://..." /></div>
                        ))}
                    </div>
                </div>

                <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-6 hover:bg-slate-50 transition-colors text-center cursor-pointer group">
                    <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => setHeroImageFile(e.target.files?.[0] || null)} />
                    <div className="flex flex-col items-center"><ImageIcon className="w-8 h-8 text-slate-300 group-hover:text-primary-500 mb-2" /><span className="text-slate-500 font-bold text-sm">{heroImageFile ? heroImageFile.name : t('updateHeroImage')}</span></div>
                </div>

                <button type="submit" disabled={isUploading} className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl hover:bg-primary-500 transition-all flex items-center justify-center disabled:opacity-70">{isUploading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /><span>{t('processing')}</span></> : <><Save className="w-5 h-5 mr-2" /> {t('saveConfig')}</>}</button>
            </form>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="glass-panel p-8 rounded-2xl border border-white/50 animate-in fade-in slide-in-from-bottom-4 max-w-lg mx-auto">
            <h2 className="text-xl font-bold text-navy-900 mb-6 flex items-center"><UserCog className="w-5 h-5 mr-2 text-primary-600" /> {t('profileSettings')}</h2>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('newEmail')}</label><div className="relative"><Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" /><input type="email" value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-navy-900 outline-none focus:border-primary-500" placeholder="admin@example.com" /></div></div>
                <div><label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('newPassword')}</label><div className="relative"><Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" /><input type="password" value={profileForm.password} onChange={e => setProfileForm({...profileForm, password: e.target.value})} className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-navy-900 outline-none focus:border-primary-500" placeholder="••••••••" /></div></div>
                <button type="submit" className="w-full bg-navy-900 text-white font-bold py-4 rounded-xl hover:bg-navy-800 transition-all flex items-center justify-center"><ShieldCheck className="w-5 h-5 mr-2" /> {t('updateCredentials')}</button>
            </form>
        </div>
      )}

      {activeTab === 'overview' && (
         <div className="text-center py-20 bg-white/10 rounded-2xl border border-white/20 border-dashed animate-in fade-in">
            <p className="text-white font-mono text-sm">{t('selectActionModule')}</p>
         </div>
      )}
    </div>
  );
};

export default AdminDashboard;
