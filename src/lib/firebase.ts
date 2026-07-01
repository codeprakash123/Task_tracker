// LocalStorage-backed simulation of Firebase Auth and Firestore
import { Task, UserProfile, ActivityLog, Feedback, SystemAnnouncement } from '../types';

// Helper to safely parse and stringify
const getStorageItem = <T>(key: string, defaultValue: T): T => {
  const val = localStorage.getItem(key);
  if (!val) return defaultValue;
  try {
    return JSON.parse(val) as T;
  } catch {
    return defaultValue;
  }
};

const setStorageItem = <T>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Listeners list for reactive onSnapshot
type SnapshotListener = () => void;
const listeners: Set<SnapshotListener> = new Set();

export const notifyListeners = () => {
  listeners.forEach(fn => fn());
};

// Initialize default data if empty
const initLocalDb = () => {
  if (!localStorage.getItem('tt_tasks')) {
    setStorageItem('tt_tasks', {});
  }
  if (!localStorage.getItem('tt_users')) {
    // Seed an admin user and standard user for quick access
    const adminProfile: UserProfile = {
      uid: 'admin-demo-id',
      email: 'admin@demo.com',
      displayName: 'System Administrator',
      role: 'admin',
      createdAt: new Date().toISOString(),
      preferences: {
        theme: 'light',
        language: 'en',
        notificationsEnabled: true
      }
    };
    const userProfile: UserProfile = {
      uid: 'user-demo-id',
      email: 'prakash@example.com',
      displayName: 'Prakash Kumar',
      role: 'user',
      createdAt: new Date().toISOString(),
      preferences: {
        theme: 'light',
        language: 'en',
        notificationsEnabled: true
      }
    };
    setStorageItem('tt_users', {
      'admin-demo-id': adminProfile,
      'user-demo-id': userProfile
    });
    setStorageItem('tt_credentials', {
      'admin@demo.com': { uid: 'admin-demo-id', password: 'password123' },
      'prakash@example.com': { uid: 'user-demo-id', password: 'password123' }
    });
  }
  if (!localStorage.getItem('tt_activity_logs')) {
    setStorageItem('tt_activity_logs', {});
  }
  if (!localStorage.getItem('tt_feedback')) {
    setStorageItem('tt_feedback', {});
  }
  if (!localStorage.getItem('tt_announcements')) {
    // Seed some initial announcements
    setStorageItem('tt_announcements', {
      'ann-1': {
        id: 'ann-1',
        title: 'TaskTracker Offline Mode Active',
        content: 'Enjoy robust, high-fidelity productivity tracking with real-time reactivity backed by local browser storage.',
        createdAt: new Date().toISOString(),
        createdBy: 'Admin'
      }
    });
  }
};

initLocalDb();

// ---------------- AUTH SIMULATION ----------------

class MockAuth {
  private authStateCallbacks: Set<(user: any) => void> = new Set();
  
  constructor() {
    // Recover session on load if any
    const activeUid = localStorage.getItem('tt_active_uid');
    if (activeUid) {
      setTimeout(() => {
        const userObj = this.getFirebaseUserObject(activeUid);
        if (userObj) {
          this.triggerAuthStateChange(userObj);
        } else {
          localStorage.removeItem('tt_active_uid');
          this.triggerAuthStateChange(null);
        }
      }, 50);
    }
  }

  getFirebaseUserObject(uid: string) {
    const users = getStorageItem<Record<string, UserProfile>>('tt_users', {});
    const userProfile = users[uid];
    if (!userProfile) return null;
    return {
      uid: userProfile.uid,
      email: userProfile.email,
      displayName: userProfile.displayName,
      emailVerified: true
    };
  }

  onAuthStateChanged(callback: (user: any) => void) {
    this.authStateCallbacks.add(callback);
    // Trigger immediately with current state
    const activeUid = localStorage.getItem('tt_active_uid');
    if (activeUid) {
      const userObj = this.getFirebaseUserObject(activeUid);
      callback(userObj);
    } else {
      callback(null);
    }
    return () => {
      this.authStateCallbacks.delete(callback);
    };
  }

  triggerAuthStateChange(user: any) {
    this.authStateCallbacks.forEach(cb => cb(user));
  }

  setCurrentUser(uid: string | null) {
    if (uid) {
      localStorage.setItem('tt_active_uid', uid);
      const userObj = this.getFirebaseUserObject(uid);
      this.triggerAuthStateChange(userObj);
    } else {
      localStorage.removeItem('tt_active_uid');
      this.triggerAuthStateChange(null);
    }
  }
}

export const auth = new MockAuth();

export const onAuthStateChanged = (authObj: MockAuth, callback: (user: any) => void) => {
  return authObj.onAuthStateChanged(callback);
};

export const signOut = async (authObj: MockAuth) => {
  authObj.setCurrentUser(null);
};

export const signInWithEmailAndPassword = async (authObj: MockAuth, email: string, password: string) => {
  const credentials = getStorageItem<Record<string, any>>('tt_credentials', {});
  const normalizedEmail = email.toLowerCase().trim();
  const cred = credentials[normalizedEmail];
  if (!cred || cred.password !== password) {
    throw new Error("Invalid email or password. Please verify your credentials (try prakash@example.com with password123, or use Guest Mode).");
  }
  authObj.setCurrentUser(cred.uid);
  return { user: authObj.getFirebaseUserObject(cred.uid)! };
};

export const createUserWithEmailAndPassword = async (authObj: MockAuth, email: string, password: string) => {
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }
  const credentials = getStorageItem<Record<string, any>>('tt_credentials', {});
  const normalizedEmail = email.toLowerCase().trim();
  if (credentials[normalizedEmail]) {
    throw new Error("An account already exists with this email address.");
  }

  const uid = 'user_' + Date.now() + Math.random().toString(36).substring(2, 11);
  credentials[normalizedEmail] = { uid, password };
  setStorageItem('tt_credentials', credentials);

  // Initialize empty profile in users collection
  const users = getStorageItem<Record<string, UserProfile>>('tt_users', {});
  const newProfile: UserProfile = {
    uid,
    email: normalizedEmail,
    displayName: normalizedEmail.split('@')[0],
    role: 'user',
    createdAt: new Date().toISOString(),
    preferences: {
      theme: 'light',
      language: 'en',
      notificationsEnabled: true
    }
  };
  users[uid] = newProfile;
  setStorageItem('tt_users', users);

  authObj.setCurrentUser(uid);
  return { user: authObj.getFirebaseUserObject(uid)! };
};

export const sendPasswordResetEmail = async (authObj: MockAuth, email: string) => {
  return true;
};

export const signInAnonymously = async (authObj: MockAuth) => {
  const uid = 'guest_' + Date.now() + Math.random().toString(36).substring(2, 11);
  const email = `${uid}@tasktracker.guest`;
  
  const users = getStorageItem<Record<string, UserProfile>>('tt_users', {});
  const guestProfile: UserProfile = {
    uid,
    email,
    displayName: 'Guest User',
    role: 'user',
    createdAt: new Date().toISOString(),
    preferences: {
      theme: 'light',
      language: 'en',
      notificationsEnabled: true
    }
  };
  users[uid] = guestProfile;
  setStorageItem('tt_users', users);

  // Update credentials
  const credentials = getStorageItem<Record<string, any>>('tt_credentials', {});
  credentials[email] = { uid, password: 'password123' };
  setStorageItem('tt_credentials', credentials);

  authObj.setCurrentUser(uid);
  return { user: authObj.getFirebaseUserObject(uid)! };
};


// ---------------- FIRESTORE SIMULATION ----------------

export const db = { isMockDb: true };

export interface CollectionRef {
  path: string;
}

export interface DocRef {
  collectionPath: string;
  id: string;
}

export interface QueryRef {
  collectionPath: string;
  filters: Array<{ field: string; op: string; value: any }>;
}

export const collection = (dbObj: any, path: string): CollectionRef => {
  return { path };
};

export const doc = (dbObj: any, path: string, id: string): DocRef => {
  return { collectionPath: path, id };
};

export const query = (colRef: CollectionRef, ...clauses: any[]): QueryRef => {
  const filters: any[] = [];
  clauses.forEach(clause => {
    if (clause && clause.type === 'where') {
      filters.push(clause);
    }
  });
  return {
    collectionPath: colRef.path,
    filters
  };
};

export const where = (field: string, op: string, value: any) => {
  return { type: 'where', field, op, value };
};

const getCollectionKey = (path: string): string => `tt_${path}`;

const getRawDocs = (path: string): Record<string, any> => {
  return getStorageItem<Record<string, any>>(getCollectionKey(path), {});
};

const setRawDocs = (path: string, docs: Record<string, any>) => {
  setStorageItem(getCollectionKey(path), docs);
  notifyListeners();
};

export const setDoc = async (docRef: DocRef, data: any) => {
  const docs = getRawDocs(docRef.collectionPath);
  docs[docRef.id] = { ...docs[docRef.id], ...data, uid: docRef.id };
  setRawDocs(docRef.collectionPath, docs);
};

export const addDoc = async (colRef: CollectionRef, data: any) => {
  const id = 'doc_' + Date.now() + Math.random().toString(36).substring(2, 11);
  const docs = getRawDocs(colRef.path);
  docs[id] = { ...data, id };
  setRawDocs(colRef.path, docs);
  return { id };
};

export const deleteDoc = async (docRef: DocRef) => {
  const docs = getRawDocs(docRef.collectionPath);
  delete docs[docRef.id];
  setRawDocs(docRef.collectionPath, docs);
};

export const updateDoc = async (docRef: DocRef, updates: any) => {
  const docs = getRawDocs(docRef.collectionPath);
  if (docs[docRef.id]) {
    docs[docRef.id] = { ...docs[docRef.id], ...updates };
    setRawDocs(docRef.collectionPath, docs);
  }
};

export const getDoc = async (docRef: DocRef) => {
  const docs = getRawDocs(docRef.collectionPath);
  const docData = docs[docRef.id];
  return {
    exists: () => !!docData,
    id: docRef.id,
    data: () => docData
  };
};

const filterDocuments = (collectionPath: string, filters: any[]) => {
  const docs = getRawDocs(collectionPath);
  let docsList = Object.keys(docs).map(id => ({ id, ...docs[id] }));
  
  filters.forEach(filter => {
    const { field, op, value } = filter;
    docsList = docsList.filter(item => {
      const itemVal = item[field];
      if (op === '==') {
        return itemVal === value;
      }
      return true;
    });
  });
  
  return docsList;
};

export const getDocs = async (ref: CollectionRef | QueryRef) => {
  let docsList: any[] = [];
  if ('filters' in ref) {
    docsList = filterDocuments(ref.collectionPath, ref.filters);
  } else {
    const docs = getRawDocs(ref.path);
    docsList = Object.keys(docs).map(id => ({ id, ...docs[id] }));
  }
  
  const snapshot = {
    forEach: (callback: (doc: any) => void) => {
      docsList.forEach(item => {
        callback({
          id: item.id,
          data: () => item
        });
      });
    },
    docs: docsList.map(item => ({
      id: item.id,
      data: () => item
    }))
  };
  return snapshot;
};

export const onSnapshot = (ref: CollectionRef | QueryRef, callback: (snapshot: any) => void) => {
  const triggerUpdate = async () => {
    const snap = await getDocs(ref);
    callback(snap);
  };
  
  listeners.add(triggerUpdate);
  triggerUpdate();
  
  return () => {
    listeners.delete(triggerUpdate);
  };
};
