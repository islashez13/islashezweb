
import { 
  collection, doc, getDocs, setDoc, updateDoc, 
  deleteDoc, onSnapshot, query, where, orderBy, 
  runTransaction, addDoc, serverTimestamp, Timestamp, getDoc, increment
} from "firebase/firestore";
// Removed Firebase Storage imports as we are switching to Cloudinary
import { 
  signOut, onAuthStateChanged, User,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile,
  updateEmail, updatePassword
} from "firebase/auth";
import { db, auth } from "./firebase";
import { Project, Comment, Rating, UserProfile, SiteConfig, BlogPost, ContactMessage, Testimonial, DesignCategory, DesignItem, VideoItem, ServiceItem, Course, CourseItem, AdminRole, AdminUser } from "../types";
import { USE_MOCK_DATA, MOCK_PROJECTS, ADMIN_EMAIL, INITIAL_SITE_CONFIG, MOCK_POSTS } from "../constants";
import { uploadToCloudinary } from "./cloudinary";

// --- Helper for Anonymous Users ---
export const getAnonymousId = () => {
  let id = localStorage.getItem('guest_anon_id');
  if (!id) {
    id = 'guest_' + Date.now() + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('guest_anon_id', id);
  }
  return id;
};

// --- Auth Functions ---

const mapUserToProfile = async (user: User): Promise<UserProfile> => {
  let role: AdminRole | undefined = undefined;
  let isAdmin = false;

  // 1. Check if Super Admin (Hardcoded)
  if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      role = 'SuperAdmin';
      isAdmin = true;
  } else if (!USE_MOCK_DATA && user.email) {
      // 2. Check if sub-admin in DB
      try {
          // Store emails as IDs in 'admins' collection for O(1) lookup
          const adminDoc = await getDoc(doc(db, 'admins', user.email.toLowerCase()));
          if (adminDoc.exists()) {
              role = adminDoc.data().role as AdminRole;
              isAdmin = true;
          }
      } catch (e) {
          console.error("Error fetching admin role", e);
      }
  }

  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || 'User',
    photoURL: user.photoURL,
    isAdmin,
    role
  };
};

export const registerWithEmail = async (name: string, email: string, pass: string): Promise<UserProfile> => {
  if (USE_MOCK_DATA) {
    const mockUser: UserProfile = {
      uid: 'mock-user-' + Date.now(),
      email: email,
      displayName: name,
      photoURL: null,
      isAdmin: email === ADMIN_EMAIL,
      role: email === ADMIN_EMAIL ? 'SuperAdmin' : undefined
    };
    localStorage.setItem('mockUser', JSON.stringify(mockUser));
    return mockUser;
  }

  const result = await createUserWithEmailAndPassword(auth, email, pass);
  await updateProfile(result.user, { displayName: name });
  return await mapUserToProfile(result.user);
};

export const loginWithEmail = async (email: string, pass: string): Promise<UserProfile> => {
  if (USE_MOCK_DATA) {
    const isAdmin = email === ADMIN_EMAIL;
    const mockUser: UserProfile = {
      uid: isAdmin ? 'mock-admin-uid' : 'mock-user-uid',
      email: email,
      displayName: isAdmin ? 'Islam Admin (Demo)' : 'Standard User (Demo)',
      photoURL: isAdmin ? 'https://i.pravatar.cc/150?img=3' : null,
      isAdmin: isAdmin,
      role: isAdmin ? 'SuperAdmin' : undefined
    };
    localStorage.setItem('mockUser', JSON.stringify(mockUser));
    return mockUser;
  }

  const result = await signInWithEmailAndPassword(auth, email, pass);
  return await mapUserToProfile(result.user);
};

export const logout = async () => {
  if (USE_MOCK_DATA) {
    localStorage.removeItem('mockUser');
    window.location.reload();
    return;
  }
  await signOut(auth);
};

export const subscribeToAuth = (callback: (user: UserProfile | null) => void) => {
  if (USE_MOCK_DATA) {
    const stored = localStorage.getItem('mockUser');
    callback(stored ? JSON.parse(stored) : null);
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      const profile = await mapUserToProfile(user);
      callback(profile);
    } else {
      callback(null);
    }
  });
};

export const updateUserCredentials = async (newEmail?: string, newPassword?: string) => {
    if (USE_MOCK_DATA) {
        alert("Credential updates simulated in Demo Mode.");
        return;
    }
    const user = auth.currentUser;
    if (!user) throw new Error("No user logged in");

    if (newEmail && newEmail !== user.email) {
        await updateEmail(user, newEmail);
    }
    
    if (newPassword) {
        await updatePassword(user, newPassword);
    }
};

// --- Admin Management (RBAC) ---

export const getAdmins = async (): Promise<AdminUser[]> => {
    if (USE_MOCK_DATA) return [];
    const q = query(collection(db, 'admins'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as AdminUser));
};

export const addAdmin = async (email: string, role: AdminRole) => {
    if (USE_MOCK_DATA) return;
    const lowerEmail = email.toLowerCase();
    await setDoc(doc(db, 'admins', lowerEmail), {
        email: lowerEmail,
        role,
        addedAt: Date.now()
    });
};

export const removeAdmin = async (email: string) => {
    if (USE_MOCK_DATA) return;
    await deleteDoc(doc(db, 'admins', email.toLowerCase()));
};

// --- Firestore Functions ---

// 0. Site Configuration (Global)
export const subscribeToConfig = (callback: (config: SiteConfig) => void) => {
  if (USE_MOCK_DATA) {
    // In Mock mode, try to read from local storage, else use constants
    const stored = localStorage.getItem('mockConfig');
    callback(stored ? JSON.parse(stored) : INITIAL_SITE_CONFIG);
    return () => {};
  }

  const docRef = doc(db, 'site_config', 'main');
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as SiteConfig);
    } else {
      callback(INITIAL_SITE_CONFIG);
    }
  });
};

export const updateConfig = async (newConfig: SiteConfig) => {
  if (USE_MOCK_DATA) {
    localStorage.setItem('mockConfig', JSON.stringify(newConfig));
    return;
  }
  const docRef = doc(db, 'site_config', 'main');
  await setDoc(docRef, newConfig, { merge: true });
};


// 1. Projects
export const getProjects = async (): Promise<Project[]> => {
  if (USE_MOCK_DATA) return new Promise(r => setTimeout(() => r(MOCK_PROJECTS), 500));
  
  const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
};

export const addProject = async (projectData: Omit<Project, 'id' | 'ratingAvg' | 'ratingCount' | 'createdAt' | 'images'>, files: File[]): Promise<void> => {
  if (USE_MOCK_DATA) {
    alert("Demo Mode: Project created (stored locally for session).");
    return;
  }

  if (!auth.currentUser) {
      throw new Error("You must be logged in to add a project.");
  }

  // Upload to Cloudinary instead of Firebase Storage
  const assetUrls: string[] = [];
  try {
    for (const file of files) {
      const url = await uploadToCloudinary(file);
      assetUrls.push(url);
    }
  } catch (error) {
    console.error("Failed to upload assets:", error);
    throw new Error("Failed to upload assets to Cloudinary");
  }

  await addDoc(collection(db, 'projects'), {
    ...projectData,
    images: assetUrls, // We still call it 'images' in DB, but it can now contain video URLs
    ratingAvg: 0,
    ratingCount: 0,
    likes: 0, // Init likes
    createdAt: Date.now()
  });
};

export const updateProject = async (id: string, projectData: Partial<Project>, newFiles?: File[]) => {
  if (USE_MOCK_DATA) return;
  
  const updates: any = { ...projectData };
  
  if (newFiles && newFiles.length > 0) {
      const assetUrls: string[] = [];
      for (const file of newFiles) {
          const url = await uploadToCloudinary(file);
          assetUrls.push(url);
      }
      updates.images = assetUrls; // Replace existing images
  }

  await updateDoc(doc(db, 'projects', id), updates);
};

export const deleteProject = async (id: string) => {
  console.log(`[DB] deleteProject called for ${id}`);
  if (USE_MOCK_DATA) return;
  try {
      await deleteDoc(doc(db, 'projects', id));
      console.log(`[DB] deleteProject success for ${id}`);
  } catch (e) {
      console.error(`[DB] deleteProject failed for ${id}`, e);
      throw e;
  }
};

// 1.5 Project Interaction (Likes)
export const likeProject = async (projectId: string) => {
    if (USE_MOCK_DATA) return;
    const ref = doc(db, 'projects', projectId);
    await updateDoc(ref, { likes: increment(1) });
};

// 2. Comments (General - for projects)
export const subscribeToComments = (projectId: string, callback: (comments: Comment[]) => void) => {
  if (USE_MOCK_DATA) {
    callback([
      { id: 'c1', projectId, userId: 'u1', userName: 'John Doe', text: 'Great work on the typography!', status: 'approved', timestamp: Date.now() },
      { id: 'c2', projectId, userId: 'u2', userName: 'Jane Smith', text: 'Could you share the repo?', status: 'pending', timestamp: Date.now() - 10000 }
    ]);
    return () => {};
  }

  const q = query(
    collection(db, 'comments'),
    where('projectId', '==', projectId)
  );

  return onSnapshot(q, (snapshot) => {
    const comments = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as Comment))
      .sort((a, b) => b.timestamp - a.timestamp); // Sort Descending
    callback(comments);
  });
};

export const postComment = async (projectId: string, user: UserProfile | null, text: string, guestName?: string) => {
  if (USE_MOCK_DATA) {
    console.log("Mock Comment Posted:", text);
    return;
  }

  const userId = user ? user.uid : getAnonymousId();
  const userName = user ? (user.displayName || 'User') : (guestName || 'Guest');
  const status = (user && user.isAdmin) ? 'approved' : 'pending';

  await addDoc(collection(db, 'comments'), {
    projectId,
    userId: userId,
    userName: userName,
    userPhoto: user ? user.photoURL : null,
    text,
    status: status,
    timestamp: Date.now()
  });
};

export const updateCommentStatus = async (commentId: string, status: 'approved' | 'rejected') => {
  if (USE_MOCK_DATA) return;
  if (status === 'rejected') {
    await deleteDoc(doc(db, 'comments', commentId));
  } else {
    await updateDoc(doc(db, 'comments', commentId), { status });
  }
};

export const deleteComment = async (commentId: string) => {
  if (USE_MOCK_DATA) return;
  await deleteDoc(doc(db, 'comments', commentId));
}

// Global Admin: Subscribe to ALL Pending Comments
export const subscribeToPendingComments = (callback: (comments: Comment[]) => void) => {
  if (USE_MOCK_DATA) {
    callback([
      { id: 'mock1', userId: 'u1', userName: 'Guest 1', text: 'This looks amazing, pending review.', status: 'pending', timestamp: Date.now() }
    ]);
    return () => {};
  }

  const q = query(
    collection(db, 'comments'),
    where('status', '==', 'pending')
  );

  return onSnapshot(q, (snapshot) => {
    const comments = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as Comment))
      .sort((a, b) => b.timestamp - a.timestamp);
    callback(comments);
  });
};

// Global Admin: Get All Approved Comments (For management)
export const getAllApprovedComments = async (): Promise<Comment[]> => {
  if (USE_MOCK_DATA) return [];
  const q = query(collection(db, 'comments'), where('status', '==', 'approved'));
  const snap = await getDocs(q);
  return snap.docs
    .map(doc => ({ id: doc.id, ...doc.data() } as Comment))
    .sort((a, b) => b.timestamp - a.timestamp);
};

// 3. Ratings (Projects)
export const submitRating = async (projectId: string, userId: string | null, score: number) => {
  if (USE_MOCK_DATA) {
    console.log(`Mock Rate: ${score} stars for project ${projectId}`);
    return;
  }

  // Use the anonymous ID if not logged in
  const raterId = userId || getAnonymousId();

  const projectRef = doc(db, 'projects', projectId);
  const ratingRef = doc(db, 'projects', projectId, 'ratings', raterId); 

  await runTransaction(db, async (transaction) => {
    const pDoc = await transaction.get(projectRef);
    const rDoc = await transaction.get(ratingRef);

    if (!pDoc.exists()) throw new Error("Project does not exist!");

    const data = pDoc.data();
    const currentAvg = data.ratingAvg || 0;
    const currentCount = data.ratingCount || 0;

    let newAvg, newCount;

    if (rDoc.exists()) {
      const oldScore = rDoc.data().score;
      const totalScore = (currentAvg * currentCount) - oldScore + score;
      newCount = currentCount;
      newAvg = totalScore / newCount;
    } else {
      const totalScore = (currentAvg * currentCount) + score;
      newCount = currentCount + 1;
      newAvg = totalScore / newCount;
    }

    transaction.set(ratingRef, { score, userId: raterId, timestamp: serverTimestamp() });
    transaction.update(projectRef, { ratingAvg: newAvg, ratingCount: newCount });
  });
};

// 3.5 Profile Ratings (Merged with Testimonials)
// Helper to recalculate global rating stats based on Approved Testimonials
const recalculateProfileStats = async () => {
    if (USE_MOCK_DATA) return;
    
    try {
        // 1. Fetch all APPROVED testimonials
        const q = query(collection(db, 'testimonials'), where('status', '==', 'approved'));
        const snap = await getDocs(q);
        const docs = snap.docs.map(d => d.data() as Testimonial);

        // 2. Calculate Stats
        const count = docs.length;
        const totalScore = docs.reduce((sum, t) => sum + (t.rating || 0), 0);
        const avg = count > 0 ? totalScore / count : 0;

        // 3. Update Site Config
        const configRef = doc(db, 'site_config', 'main');
        await setDoc(configRef, {
            profileStats: { ratingAvg: avg, ratingCount: count }
        }, { merge: true });
        
        console.log(`[DB] Recalculated stats: ${avg} (${count} reviews)`);
    } catch (e) {
        console.error("Failed to recalculate profile stats", e);
    }
};

// Deprecated: Independent Profile Rating (Replaced by Testimonial-based rating)
export const submitProfileRating = async (score: number, userId?: string | null) => {
  // Keeping this function stub for type safety if called elsewhere, but it should ideally be removed
  // or redirected to testimonials. For now, we do nothing or log warning.
  console.warn("submitProfileRating is deprecated. Use addTestimonial instead.");
};

export const getUserProfileRating = async (userId?: string | null): Promise<number> => {
   // Deprecated
   return 0;
}

// 4. Admin Stats
export const getStats = async () => {
    if (USE_MOCK_DATA) return { totalProjects: 12, totalComments: 45, avgRating: 4.8 };
    const pSnap = await getDocs(collection(db, 'projects'));
    return {
        totalProjects: pSnap.size,
        totalComments: 0, 
        avgRating: 0 
    };
}

// 5. Blog Posts
export const getBlogPosts = async (): Promise<BlogPost[]> => {
  if (USE_MOCK_DATA) return MOCK_POSTS;
  
  try {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BlogPost));
  } catch (e) {
    console.warn("Could not fetch blog posts (maybe collection empty)", e);
    return [];
  }
};

export const getBlogPostById = async (id: string): Promise<BlogPost | null> => {
    if (USE_MOCK_DATA) return MOCK_POSTS.find(p => p.id === id) || null;
    const docSnap = await getDoc(doc(db, 'posts', id));
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as BlogPost;
    }
    return null;
}

export const addBlogPost = async (postData: Omit<BlogPost, 'id' | 'image' | 'date'>, file: File) => {
   if (USE_MOCK_DATA) {
     alert("Demo Mode: Blog post simulated.");
     return;
   }

   // 1. Upload Image
   let imageUrl = 'https://picsum.photos/800/400'; // Fallback
   try {
      imageUrl = await uploadToCloudinary(file);
   } catch(e) {
      console.error("Image upload failed, using fallback", e);
      throw new Error("Failed to upload blog image");
   }

   // 2. Add to Firestore
   await addDoc(collection(db, 'posts'), {
      ...postData,
      image: imageUrl,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      likes: 0,
      views: 0,
      createdAt: serverTimestamp()
   });
};

export const updateBlogPost = async (id: string, postData: Partial<BlogPost>, newFile?: File) => {
    if (USE_MOCK_DATA) return;
    
    const updates: any = { ...postData };
    if (newFile) {
        const imageUrl = await uploadToCloudinary(newFile);
        updates.image = imageUrl;
    }
    
    await updateDoc(doc(db, 'posts', id), updates);
};

export const deleteBlogPost = async (id: string) => {
    console.log(`[DB] deleteBlogPost called for ${id}`);
    if (USE_MOCK_DATA) {
        console.log("[DB] Mock mode, ignoring delete");
        return;
    }
    try {
        await deleteDoc(doc(db, 'posts', id));
        console.log(`[DB] deleteBlogPost success for ${id}`);
    } catch (e) {
        console.error(`[DB] deleteBlogPost failed for ${id}`, e);
        throw e;
    }
};

// Blog Interactions
export const interactWithPost = async (postId: string, type: 'like' | 'view') => {
    if (USE_MOCK_DATA) return;
    const postRef = doc(db, 'posts', postId);
    
    // Using increment from firestore for atomic updates
    if (type === 'like') {
        // Simple implementation: No checking if user already liked (IP/ID check would require more DB structure)
        // For portfolio purposes, simple increment is fine.
        await updateDoc(postRef, { likes: increment(1) });
    } else if (type === 'view') {
        await updateDoc(postRef, { views: increment(1) });
    }
};

export const postBlogComment = async (postId: string, user: UserProfile | null, text: string, guestName?: string) => {
  if (USE_MOCK_DATA) return;

  const userId = user ? user.uid : getAnonymousId();
  const userName = user ? (user.displayName || 'User') : (guestName || 'Guest');
  const status = (user && user.isAdmin) ? 'approved' : 'pending';

  await addDoc(collection(db, 'comments'), {
    postId, // Specifically for blog posts
    userId: userId,
    userName: userName,
    userPhoto: user ? user.photoURL : null,
    text,
    status: status,
    timestamp: Date.now()
  });
};

export const subscribeToBlogComments = (postId: string, callback: (comments: Comment[]) => void) => {
  if (USE_MOCK_DATA) {
    callback([]);
    return () => {};
  }

  // NOTE: Removed orderBy('timestamp', 'desc') to avoid needing a Composite Index.
  // We sort client-side instead.
  const q = query(
    collection(db, 'comments'),
    where('postId', '==', postId)
  );

  return onSnapshot(q, (snapshot) => {
    const comments = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as Comment))
      .sort((a, b) => b.timestamp - a.timestamp); // Sort Descending
    callback(comments);
  });
};

// 6. Contact Messages (New)
export const sendContactMessage = async (messageData: Omit<ContactMessage, 'id' | 'timestamp' | 'isRead'>) => {
  if (USE_MOCK_DATA) {
    console.log("Mock Message Sent:", messageData);
    return;
  }
  
  await addDoc(collection(db, 'contact_messages'), {
    ...messageData,
    timestamp: Date.now(),
    isRead: false
  });
};

export const subscribeToContactMessages = (callback: (messages: ContactMessage[]) => void) => {
  if (USE_MOCK_DATA) {
    callback([
      { id: 'msg1', name: 'Potential Client', email: 'client@example.com', subject: 'Project Proposal', message: 'Hi Islam, interested in your services.', timestamp: Date.now(), isRead: false }
    ]);
    return () => {};
  }

  // Admin only - requires proper Firestore rules
  const q = query(collection(db, 'contact_messages'));
  
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as ContactMessage))
      .sort((a, b) => b.timestamp - a.timestamp);
    callback(messages);
  });
};

export const markMessageAsRead = async (messageId: string) => {
  if (USE_MOCK_DATA) return;
  const docRef = doc(db, 'contact_messages', messageId);
  await updateDoc(docRef, { isRead: true });
};

export const deleteMessage = async (messageId: string) => {
  if (USE_MOCK_DATA) return;
  await deleteDoc(doc(db, 'contact_messages', messageId));
};

// 7. Testimonials (Unified with Ratings)
export const addTestimonial = async (text: string, user: UserProfile | null, guestName?: string, rating: number = 5) => {
    if (USE_MOCK_DATA) return;
    const userId = user ? user.uid : getAnonymousId();
    const userName = user ? (user.displayName || 'User') : (guestName || 'Guest');
    const status = (user && user.isAdmin) ? 'approved' : 'pending';

    await addDoc(collection(db, 'testimonials'), {
        userId,
        userName,
        userPhoto: user ? user.photoURL : null,
        text,
        rating, // Now mandatory
        status,
        timestamp: Date.now()
    });
    
    // If admin adds it directly, we recalculate stats immediately
    if (status === 'approved') {
        await recalculateProfileStats();
    }
};

export const subscribeToApprovedTestimonials = (callback: (testimonials: Testimonial[]) => void) => {
    if (USE_MOCK_DATA) {
        callback([
            { id: '1', userId: 'u1', userName: 'Client A', text: 'Excellent work!', rating: 5, status: 'approved', timestamp: Date.now() },
            { id: '2', userId: 'u2', userName: 'Client B', text: 'Very professional.', rating: 5, status: 'approved', timestamp: Date.now() }
        ]);
        return () => {};
    }

    const q = query(
        collection(db, 'testimonials'),
        where('status', '==', 'approved')
    );

    return onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Testimonial));
        callback(items);
    });
};

// NEW: Subscribe to Pending Testimonials (For Admin)
export const subscribeToPendingTestimonials = (callback: (testimonials: Testimonial[]) => void) => {
    if (USE_MOCK_DATA) {
        callback([]);
        return () => {};
    }
    const q = query(
        collection(db, 'testimonials'),
        where('status', '==', 'pending')
    );
    return onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Testimonial));
        callback(items);
    });
};

export const getAllApprovedTestimonials = async (): Promise<Testimonial[]> => {
    if (USE_MOCK_DATA) return [];
    const q = query(collection(db, 'testimonials'), where('status', '==', 'approved'));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Testimonial));
}

// NEW: Update Testimonial Status & Recalculate Stats
export const updateTestimonialStatus = async (id: string, status: 'approved' | 'rejected') => {
    if (USE_MOCK_DATA) return;
    if (status === 'rejected') {
        await deleteDoc(doc(db, 'testimonials', id));
    } else {
        await updateDoc(doc(db, 'testimonials', id), { status });
    }
    
    // Recalculate global stats if status changed
    await recalculateProfileStats();
};

export const deleteTestimonial = async (id: string) => {
    if (USE_MOCK_DATA) return;
    await deleteDoc(doc(db, 'testimonials', id));
    // Recalculate global stats after deletion
    await recalculateProfileStats();
}

// 8. Graphic Design Gallery Functions

// Subscribe to Design Categories (for Filtering & Admin)
export const subscribeToDesignCategories = (callback: (categories: DesignCategory[]) => void) => {
  if (USE_MOCK_DATA) {
    callback([
      { id: '1', name: 'Logos', isVisible: true, order: 1 },
      { id: '2', name: 'CVs', isVisible: true, order: 2 },
      { id: '3', name: 'Ads', isVisible: true, order: 3 },
      { id: '4', name: 'Covers', isVisible: true, order: 4 },
    ]);
    return () => {};
  }

  const q = query(collection(db, 'design_categories'), orderBy('order'));
  return onSnapshot(q, 
    (snapshot) => {
      const cats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DesignCategory));
      callback(cats);
    },
    (error) => {
      console.warn("Design Categories subscription failed (likely permissions):", error.message);
      // Callback with empty to prevent UI hang if needed, or just log.
      callback([]); 
    }
  );
};

// Auto-initialize categories (To be called from Admin Dashboard)
export const initializeDesignCategories = async () => {
    if (USE_MOCK_DATA) return;
    
    // Check for admin privileges before attempting initialization
    const user = auth.currentUser;
    if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        // console.log("[DB] Skipping category init: User is not admin or not logged in.");
        return;
    }
    
    try {
        const q = query(collection(db, 'design_categories'));
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
            console.log("Initializing default design categories...");
            const defaults = ['Logos', 'CVs', 'Ads', 'Covers'];
            for (let i = 0; i < defaults.length; i++) {
                await addDoc(collection(db, 'design_categories'), {
                    name: defaults[i],
                    isVisible: true,
                    order: i + 1
                });
            }
        }
    } catch (e) {
        console.error("Failed to initialize categories:", e);
    }
};

// Design Items Subscription (All items, ordered by creation)
export const subscribeToDesignItems = (callback: (items: DesignItem[]) => void) => {
    if (USE_MOCK_DATA) {
        callback([]);
        return () => {};
    }
    const q = query(collection(db, 'design_items'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, 
      (snapshot) => {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DesignItem));
        callback(items);
      },
      (error) => {
        console.warn("Design Items subscription failed:", error.message);
        callback([]);
      }
    );
};

// Add Design Category
export const addDesignCategory = async (name: string, nameAr?: string) => {
    if (USE_MOCK_DATA) return;
    const snap = await getDocs(collection(db, 'design_categories'));
    const order = snap.size + 1;
    await addDoc(collection(db, 'design_categories'), {
        name,
        nameAr: nameAr || '',
        isVisible: true,
        order
    });
};

// Toggle Category Visibility
export const toggleDesignCategoryVisibility = async (id: string, currentStatus: boolean) => {
    if (USE_MOCK_DATA) return;
    await updateDoc(doc(db, 'design_categories', id), { isVisible: !currentStatus });
};

// Delete Category
export const deleteDesignCategory = async (id: string) => {
    if (USE_MOCK_DATA) return;
    await deleteDoc(doc(db, 'design_categories', id));
};

// Add Design Item
export const addDesignItem = async (categoryId: string, file: File, title: string = '', titleAr: string = '') => {
    if (USE_MOCK_DATA) return;
    
    try {
        const imageUrl = await uploadToCloudinary(file);
        await addDoc(collection(db, 'design_items'), {
            categoryId,
            imageUrl,
            title,
            titleAr,
            likes: 0, // Init likes
            createdAt: Date.now()
        });
    } catch(e) {
        console.error("Failed to add design item", e);
        throw e;
    }
};

export const updateDesignItem = async (id: string, data: Partial<DesignItem>) => {
    if (USE_MOCK_DATA) return;
    await updateDoc(doc(db, 'design_items', id), data);
};

export const deleteDesignItem = async (id: string) => {
    if (USE_MOCK_DATA) return;
    await deleteDoc(doc(db, 'design_items', id));
};

// Design Item Like (Atomic Increment)
export const likeDesignItem = async (designId: string) => {
    if (USE_MOCK_DATA) return;
    const ref = doc(db, 'design_items', designId);
    await updateDoc(ref, { likes: increment(1) });
};

// --- VIDEO FUNCTIONS ---

export const getVideos = async (): Promise<VideoItem[]> => {
    if (USE_MOCK_DATA) return [];
    
    const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as VideoItem));
};

export const getVideoById = async (id: string): Promise<VideoItem | null> => {
    if (USE_MOCK_DATA) return null;
    const docSnap = await getDoc(doc(db, 'videos', id));
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as VideoItem;
    }
    return null;
}

export const addVideo = async (videoData: Omit<VideoItem, 'id' | 'views' | 'likes' | 'createdAt'>, thumbnailFile?: File | null) => {
    if (USE_MOCK_DATA) return;
    
    let thumbUrl = videoData.thumbnail || ''; // Use passed thumbnail if exists (e.g. from auto-generation logic)

    if (thumbnailFile) {
        try {
            thumbUrl = await uploadToCloudinary(thumbnailFile);
        } catch(e) {
            console.error("Failed to upload video thumbnail", e);
        }
    } else if (!thumbUrl) {
        // Try to generate a standard thumbnail if it's YouTube
        if (videoData.platform === 'youtube') {
             const match = videoData.videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
             if (match) {
                 thumbUrl = `https://img.youtube.com/vi/${match[1]}/mqdefault.jpg`;
             }
        }
    }

    await addDoc(collection(db, 'videos'), {
        ...videoData,
        thumbnail: thumbUrl || 'https://via.placeholder.com/640x360?text=Video', // Fallback
        views: 0,
        likes: 0,
        createdAt: Date.now()
    });
};

export const updateVideo = async (id: string, videoData: Partial<VideoItem>, newThumbnailFile?: File | null) => {
    if (USE_MOCK_DATA) return;
    
    const updates: any = { ...videoData };
    
    if (newThumbnailFile) {
        try {
            const thumbUrl = await uploadToCloudinary(newThumbnailFile);
            updates.thumbnail = thumbUrl;
        } catch(e) {
            console.error("Failed to upload video thumbnail update", e);
        }
    }
    
    // Auto update thumbnail if URL changed to a YouTube one and no custom thumbnail is present
    if (updates.videoUrl && updates.platform === 'youtube' && !updates.thumbnail && !newThumbnailFile) {
         const match = updates.videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]+)/);
         if (match) {
             updates.thumbnail = `https://img.youtube.com/vi/${match[1]}/mqdefault.jpg`;
         }
    }

    await updateDoc(doc(db, 'videos', id), updates);
};

export const deleteVideo = async (id: string) => {
    if (USE_MOCK_DATA) return;
    await deleteDoc(doc(db, 'videos', id));
};

export const interactWithVideo = async (videoId: string, type: 'like' | 'view') => {
    if (USE_MOCK_DATA) return;
    const ref = doc(db, 'videos', videoId);
    if (type === 'like') {
        await updateDoc(ref, { likes: increment(1) });
    } else {
        await updateDoc(ref, { views: increment(1) });
    }
};

// Video Comments
export const postVideoComment = async (videoId: string, user: UserProfile | null, text: string, guestName?: string) => {
    if (USE_MOCK_DATA) return;
  
    const userId = user ? user.uid : getAnonymousId();
    const userName = user ? (user.displayName || 'User') : (guestName || 'Guest');
    const status = (user && user.isAdmin) ? 'approved' : 'pending';
  
    await addDoc(collection(db, 'comments'), {
      videoId, 
      userId,
      userName,
      userPhoto: user ? user.photoURL : null,
      text,
      status,
      timestamp: Date.now()
    });
};

export const subscribeToVideoComments = (videoId: string, callback: (comments: Comment[]) => void) => {
    if (USE_MOCK_DATA) {
        callback([]);
        return () => {};
    }
    const q = query(collection(db, 'comments'), where('videoId', '==', videoId));
    return onSnapshot(q, (snapshot) => {
        const comments = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Comment))
          .sort((a, b) => b.timestamp - a.timestamp);
        callback(comments);
    });
};

// --- Services / Pricing Functions ---

export const subscribeToServices = (callback: (services: ServiceItem[]) => void) => {
    if (USE_MOCK_DATA) {
        callback([]);
        return () => {};
    }
    const q = query(collection(db, 'services'), orderBy('order'));
    return onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceItem));
        callback(items);
    });
};

export const addService = async (data: Omit<ServiceItem, 'id'>) => {
    if (USE_MOCK_DATA) return;
    await addDoc(collection(db, 'services'), data);
};

export const updateService = async (id: string, data: Partial<ServiceItem>) => {
    if (USE_MOCK_DATA) return;
    await updateDoc(doc(db, 'services', id), data);
};

export const deleteService = async (id: string) => {
    if (USE_MOCK_DATA) return;
    await deleteDoc(doc(db, 'services', id));
};

// Auto-initialize Default Services based on the user's image data
export const initializeServices = async () => {
    if (USE_MOCK_DATA) return;
    
    // Check for admin privileges
    const user = auth.currentUser;
    if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        return;
    }

    try {
        const q = query(collection(db, 'services'));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            console.log("Initializing default services...");
            const defaultServices = [
                {
                    title: "تصميم الجرافيك",
                    description: "هل تحتاج إلى هوية بصرية مميزة؟ نحن نقدم تصميم شعارات وإعلانات وأغلفة بجودة عالية.",
                    price: "150 ج.م",
                    icon: "Palette",
                    order: 1
                },
                {
                    title: "تدقيق الكتب والنصوص",
                    description: "نقدم خدمة تدقيق شاملة للكتب والنصوص لضمان خلوها من الأخطاء اللغوية والنحوية.",
                    price: "50 ج.م لكل ألف كلمة",
                    icon: "BookOpen",
                    order: 2
                },
                {
                    title: "كتابة المقالات",
                    description: "نقدم لك محتوى جذاب ومخصص لأهدافك التعليمية أو التسويقية.",
                    price: "100 ج.م لكل ألف كلمة",
                    icon: "PenTool",
                    order: 3
                },
                {
                    title: "إنشاء الفيديو",
                    description: "خدمة إنشاء الفيديو لدينا تحول أفكارك إلى مقاطع مبهرة، سواء لترويج منتج أو إحياء ذكريات.",
                    price: "200 ج.م",
                    icon: "Video",
                    order: 4
                }
            ];

            for (const service of defaultServices) {
                await addDoc(collection(db, 'services'), service);
            }
        }
    } catch (e) {
        console.error("Failed to initialize services:", e);
    }
};

// --- COURSE FUNCTIONS ---

export const getCourses = async (): Promise<Course[]> => {
  if (USE_MOCK_DATA) return [];
  const q = query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
};

export const subscribeToCourses = (callback: (courses: Course[]) => void) => {
  if (USE_MOCK_DATA) {
      callback([]);
      return () => {};
  }
  const q = query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
      callback(items);
  });
};

export const getCourseById = async (id: string): Promise<Course | null> => {
  if (USE_MOCK_DATA) return null;
  const docSnap = await getDoc(doc(db, 'courses', id));
  if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Course;
  }
  return null;
}

export const addCourse = async (courseData: Omit<Course, 'id' | 'studentCount' | 'rating' | 'createdAt' | 'thumbnail'>, thumbnailFile: File) => {
  if (USE_MOCK_DATA) return;
  
  let thumbUrl = '';
  try {
      thumbUrl = await uploadToCloudinary(thumbnailFile);
  } catch(e) {
      console.error("Failed to upload course thumbnail", e);
      throw new Error("Failed to upload thumbnail");
  }

  await addDoc(collection(db, 'courses'), {
      ...courseData,
      thumbnail: thumbUrl,
      studentCount: 0,
      rating: 0,
      createdAt: Date.now()
  });
};

export const updateCourse = async (id: string, courseData: Partial<Course>, newThumbnailFile?: File) => {
  if (USE_MOCK_DATA) return;
  
  const updates: any = { ...courseData };
  if (newThumbnailFile) {
      try {
          const thumbUrl = await uploadToCloudinary(newThumbnailFile);
          updates.thumbnail = thumbUrl;
      } catch(e) {
          console.error("Failed to upload new course thumbnail", e);
      }
  }
  
  await updateDoc(doc(db, 'courses', id), updates);
};

export const deleteCourse = async (id: string) => {
  if (USE_MOCK_DATA) return;
  await deleteDoc(doc(db, 'courses', id));
};

// --- COURSE CURRICULUM (Lessons/Quizzes/Attachments) ---

export const subscribeToCourseCurriculum = (courseId: string, callback: (items: CourseItem[]) => void) => {
  if (USE_MOCK_DATA) {
    callback([]);
    return () => {};
  }
  // Sub-collection under specific course
  const q = query(collection(db, 'courses', courseId, 'curriculum'), orderBy('order', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(doc => ({ id: doc.id, courseId, ...doc.data() } as CourseItem));
    callback(items);
  });
};

export const addCourseItem = async (courseId: string, itemData: Omit<CourseItem, 'id' | 'courseId' | 'createdAt'>) => {
  if (USE_MOCK_DATA) return;
  await addDoc(collection(db, 'courses', courseId, 'curriculum'), {
    ...itemData,
    createdAt: Date.now()
  });
};

export const deleteCourseItem = async (courseId: string, itemId: string) => {
  if (USE_MOCK_DATA) return;
  await deleteDoc(doc(db, 'courses', courseId, 'curriculum', itemId));
};
