import React, { useState, useEffect } from 'react';
import { 
  auth, 
  db,
  onAuthStateChanged, 
  signOut,
  collection, 
  onSnapshot, 
  query, 
  where, 
  doc, 
  setDoc, 
  addDoc, 
  deleteDoc, 
  updateDoc,
  getDoc,
  getDocs
} from './lib/firebase';
import { Task, UserProfile, ActivityLog } from './types';
import AuthScreen from './components/AuthScreen';
import Navbar from './components/Navbar';
import KanbanBoard from './components/KanbanBoard';
import CalendarView from './components/CalendarView';
import AnalyticsView from './components/AnalyticsView';
import AdminDashboard from './components/AdminDashboard';
import AboutFaqContact from './components/AboutFaqContact';
import TaskFormModal from './components/TaskFormModal';
import { 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  Pin, 
  AlertTriangle, 
  Calendar,
  Layers,
  ArrowRight,
  Megaphone,
  BellRing,
  Loader2
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Views navigation state
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Modals state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultModalDate, setDefaultModalDate] = useState<string>('');

  // Preference / Utilities States
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [language, setLanguage] = useState('en');
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; read: boolean; time: string }>>([
    { id: '1', title: 'TaskTracker Platform loaded successfully!', read: false, time: 'Just now' }
  ]);

  // System Announcements State
  const [announcements, setAnnouncements] = useState<any[]>([]);

  // Listen to Auth State changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        // Fetch or create user profile in firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        let profile: UserProfile;
        if (userDoc.exists()) {
          profile = userDoc.data() as UserProfile;
        } else {
          // Fallback if not synchronised inside AuthScreen
          profile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || `${firebaseUser.uid}@demo.user`,
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            role: 'user',
            createdAt: new Date().toISOString(),
            preferences: {
              theme: 'light',
              language: 'en',
              notificationsEnabled: true
            }
          };
          await setDoc(userDocRef, profile);
        }
        
        setUserProfile(profile);
        setTheme(profile.preferences?.theme || 'light');
        setLanguage(profile.preferences?.language || 'en');
        
        // Add log entry
        await addDoc(collection(db, 'activity_logs'), {
          userId: profile.uid,
          userEmail: profile.email,
          action: 'User Session Login',
          details: `User logged in securely into ${profile.role} dashboard`,
          timestamp: new Date().toISOString()
        });

      } else {
        setUser(null);
        setUserProfile(null);
        setTasks([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Listen to tasks for the active signed-in user in real-time
  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'tasks'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const taskList: Task[] = [];
      snapshot.forEach((doc) => {
        taskList.push({ id: doc.id, ...doc.data() } as Task);
      });
      setTasks(taskList);

      // Seed mock tasks if user has absolutely no tasks (for first time trial)
      if (taskList.length === 0) {
        seedSampleTasks(user.uid);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Listen to system broadcasts/announcements
  useEffect(() => {
    if (!user) return;
    const q = collection(db, 'announcements');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const annList: any[] = [];
      snapshot.forEach(doc => {
        annList.push({ id: doc.id, ...doc.data() });
      });
      setAnnouncements(annList);
      
      if (annList.length > 0) {
        const latest = annList[annList.length - 1];
        // Append to notifications
        setNotifications(prev => [
          { id: `ann-${latest.id}`, title: `📢 Announcement: ${latest.title}`, read: false, time: 'Just now' },
          ...prev
        ]);
      }
    });
    return () => unsubscribe();
  }, [user]);

  // Seed sample tasks to help users immediately explore the platform
  const seedSampleTasks = async (userId: string) => {
    const samples = [
      {
        userId,
        title: "Explore TaskTracker Dashboard",
        description: "Check out the KPI summaries, list metrics, and visual Recharts configurations.",
        status: "pending",
        priority: "high",
        category: "Work",
        dueDate: new Date(2026, 6, 2, 17, 0).toISOString(), // July 2, 2026
        reminder: null,
        isPinned: true,
        isRecurring: false,
        recurrence: "none",
        tags: ["intro", "dashboard"],
        subtasks: [
          { id: "sub-1", title: "View charts in Analytics page", isCompleted: false },
          { id: "sub-2", title: "Submit a feedback in FAQs", isCompleted: false }
        ],
        notes: "TaskTracker is optimized for modern productivity flows.",
        attachments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        userId,
        title: "Review smart NLP parsing engine",
        description: "Test adding a task with natural language by talking or writing sentences.",
        status: "pending",
        priority: "medium",
        category: "Personal",
        dueDate: new Date(2026, 6, 3, 18, 0).toISOString(),
        reminder: null,
        isPinned: false,
        isRecurring: true,
        recurrence: "daily",
        tags: ["ai", "nlp"],
        subtasks: [],
        notes: "Example sentence: Meet Prakesh at 5pm tomorrow to study React",
        attachments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        userId,
        title: "Check off finished operations",
        description: "Simulate finishing a task to see updates in Recharts completion trend.",
        status: "completed",
        priority: "low",
        category: "Personal",
        dueDate: new Date(2026, 6, 1, 10, 0).toISOString(),
        reminder: null,
        isPinned: false,
        isRecurring: false,
        recurrence: "none",
        tags: ["demo"],
        subtasks: [],
        notes: "Completed items display inside the completed Kanban list.",
        attachments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    for (const sample of samples) {
      await addDoc(collection(db, 'tasks'), sample);
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDuplicateTask = async (task: Task) => {
    try {
      const duplicate: Omit<Task, 'id'> = {
        userId: task.userId,
        title: `${task.title} (Duplicate)`,
        description: task.description,
        status: task.status,
        priority: task.priority,
        category: task.category,
        dueDate: task.dueDate,
        reminder: task.reminder,
        isPinned: task.isPinned,
        isRecurring: task.isRecurring,
        recurrence: task.recurrence,
        tags: task.tags,
        subtasks: task.subtasks.map(s => ({ ...s, id: `sub-${Date.now()}-${Math.random()}` })),
        notes: task.notes,
        attachments: task.attachments,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await addDoc(collection(db, 'tasks'), duplicate);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditTaskClick = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleOpenNewTaskModalWithDate = (dateString: string) => {
    setEditingTask(null);
    setDefaultModalDate(dateString);
    setTaskModalOpen(true);
  };

  const handleSaveTask = async (taskData: Omit<Task, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return;
    try {
      if (editingTask) {
        // Edit Mode
        const taskRef = doc(db, 'tasks', editingTask.id);
        await updateDoc(taskRef, {
          ...taskData,
          updatedAt: new Date().toISOString()
        });
      } else {
        // Add Mode
        const newTask: Omit<Task, 'id'> = {
          userId: user.uid,
          ...taskData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        await addDoc(collection(db, 'tasks'), newTask);
      }
    } catch (err) {
      console.error("Error saving task:", err);
    }
  };

  const handleLogout = async () => {
    if (userProfile) {
      // Log Action
      await addDoc(collection(db, 'activity_logs'), {
        userId: userProfile.uid,
        userEmail: userProfile.email,
        action: 'User Session Logout',
        details: 'User logged out securely',
        timestamp: new Date().toISOString()
      });
    }
    await signOut(auth);
  };

  const handleExportToCsv = () => {
    if (tasks.length === 0) return;
    const headers = ['Title', 'Description', 'Status', 'Priority', 'Category', 'Due Date', 'Pinned', 'Tags', 'Notes', 'Created At'];
    const rows = tasks.map(t => [
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.status,
      t.priority,
      t.category,
      t.dueDate,
      t.isPinned ? 'Yes' : 'No',
      `"${t.tags.join(', ')}"`,
      `"${t.notes.replace(/"/g, '""')}"`,
      t.createdAt
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "workspace_tasks_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  if (loading) {
    return (
      <div id="loader-screen" className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Restoring platform credentials...</span>
      </div>
    );
  }

  // Not Authenticated
  if (!user || !userProfile) {
    return <AuthScreen onAuthSuccess={(profile) => setUserProfile(profile)} />;
  }

  // Dashboard Stats calculations
  const totalCount = tasks.length;
  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const pendingCount = tasks.filter(t => t.status === 'pending').length;
  const pinnedCount = tasks.filter(t => t.isPinned).length;
  
  const overdueCount = tasks.filter(t => {
    return t.status === 'pending' && t.dueDate && new Date(t.dueDate) < new Date();
  }).length;

  const todayTasks = tasks.filter(t => {
    if (!t.dueDate) return false;
    const d = new Date(t.dueDate);
    const today = new Date();
    return d.getDate() === today.getDate() &&
           d.getMonth() === today.getMonth() &&
           d.getFullYear() === today.getFullYear();
  });

  const upcomingTasks = tasks.filter(t => {
    if (!t.dueDate) return false;
    const d = new Date(t.dueDate);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // end of today
    return d > today && t.status === 'pending';
  }).slice(0, 5);

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 font-sans transition-colors duration-200 ${theme === 'dark' ? 'dark bg-slate-950 text-white' : ''}`}>
      
      {/* Navbar section */}
      <Navbar
        user={userProfile}
        currentView={currentView}
        setCurrentView={setCurrentView}
        theme={theme}
        setTheme={setTheme}
        language={language}
        setLanguage={setLanguage}
        notifications={notifications}
        markNotificationsAsRead={markNotificationsAsRead}
        onLogout={handleLogout}
      />

      {/* Main Workspace Layout */}
      <main id="main-workspace-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* System broadcasts bar if any */}
        {announcements.length > 0 && (
          <div className="mb-6 bg-amber-50 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/40 p-4 rounded-2xl flex items-start gap-3 animate-fadeIn">
            <Megaphone className="h-5 w-5 text-amber-600 shrink-0 mt-0.5 animate-bounce" />
            <div>
              <p className="text-xs font-black text-amber-800 dark:text-amber-400">SYSTEM BROADCAST:</p>
              <p className="text-xs text-amber-700 dark:text-amber-300 font-semibold leading-relaxed mt-0.5">{announcements[announcements.length - 1].content}</p>
            </div>
          </div>
        )}

        {currentView === 'dashboard' && (
          /* Main Dashboard layout summary details */
          <div className="space-y-8">
            
            {/* Greeting */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                  Hello, {userProfile.displayName}!
                </h1>
                <p className="text-sm text-slate-400 dark:text-slate-500 font-semibold mt-1">
                  Track, analyze, and automate tasks in one beautiful workspace.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingTask(null);
                  setTaskModalOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 px-6 rounded-2xl shadow-lg shadow-indigo-500/10 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" /> Designate New Task
              </button>
            </div>

            {/* Dashboard Quick KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-2xl shadow-2xs flex items-center gap-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl shrink-0">
                  <Layers className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Workspace</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">{totalCount}</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-2xl shadow-2xs flex items-center gap-4">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Completed</span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{completedCount}</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-2xl shadow-2xs flex items-center gap-4">
                <div className="p-3 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-xl shrink-0">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Overdue Alerts</span>
                  <span className="text-2xl font-black text-rose-600 dark:text-rose-400">{overdueCount}</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-2xl shadow-2xs flex items-center gap-4">
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-xl shrink-0">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pinned Targets</span>
                  <span className="text-2xl font-black text-amber-600 dark:text-amber-400">{pinnedCount}</span>
                </div>
              </div>
            </div>

            {/* List columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Today's Focus & Pinned Tasks */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Pinned / Priority List */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
                    <h3 className="font-bold text-sm uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      📌 High-Priority & Pinned Workspace Tasks
                    </h3>
                    <button 
                      onClick={() => setCurrentView('kanban')}
                      className="text-xs text-slate-400 hover:text-indigo-500 font-bold flex items-center gap-0.5"
                    >
                      View Board <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {tasks.filter(t => t.isPinned || (t.priority === 'high' && t.status === 'pending')).length === 0 ? (
                      <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-6">No pinned or high priority tasks</p>
                    ) : (
                      tasks.filter(t => t.isPinned || (t.priority === 'high' && t.status === 'pending')).slice(0, 5).map(task => (
                        <div 
                          key={task.id} 
                          onClick={() => handleEditTaskClick(task)}
                          className="p-4 bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-2xl hover:border-indigo-200 transition-all cursor-pointer flex justify-between items-center"
                        >
                          <div className="space-y-1">
                            <h4 className="font-bold text-xs text-slate-800 dark:text-white">{task.title}</h4>
                            <div className="flex gap-2">
                              <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 dark:bg-indigo-950/20 px-1.5 py-0.2 rounded-md">📁 {task.category}</span>
                              <span className="text-[9px] font-semibold text-slate-400">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</span>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-2 py-0.5 rounded-full border border-rose-100/30">
                            {task.priority.toUpperCase()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Today's Tasks */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
                    <h3 className="font-bold text-sm uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      📅 Scheduled For Today ({todayTasks.length})
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {todayTasks.length === 0 ? (
                      <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-6">No tasks scheduled for today. Take a breather!</p>
                    ) : (
                      todayTasks.map(task => (
                        <div 
                          key={task.id}
                          onClick={() => handleEditTaskClick(task)}
                          className="p-4 bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 rounded-2xl hover:border-emerald-200 transition-all cursor-pointer flex justify-between items-center"
                        >
                          <div className="space-y-1">
                            <h4 className="font-bold text-xs text-slate-800 dark:text-white">{task.title}</h4>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-sm">{task.description}</p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${task.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                            {task.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column: Upcoming Tasks / Sidebars info */}
              <div className="space-y-6">
                
                {/* Upcoming Tasks */}
                <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xs space-y-4">
                  <h3 className="font-bold text-sm uppercase tracking-wider text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-850 pb-3">
                    🔮 Upcoming Milestones ({upcomingTasks.length})
                  </h3>

                  <div className="space-y-3">
                    {upcomingTasks.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">No upcoming tasks scheduled</p>
                    ) : (
                      upcomingTasks.map(task => (
                        <div 
                          key={task.id}
                          onClick={() => handleEditTaskClick(task)}
                          className="p-3 bg-slate-50/50 dark:bg-slate-850/50 border border-slate-100/50 dark:border-slate-800 rounded-xl hover:bg-slate-50 transition-all cursor-pointer flex justify-between items-center"
                        >
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate pr-2">{task.title}</span>
                          <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Quick Info Box */}
                <div className="bg-indigo-600 rounded-3xl p-6 text-white space-y-3 shadow-md relative overflow-hidden">
                  <div className="absolute -top-12 -right-12 p-8 text-indigo-500/20 pointer-events-none">
                    <Sparkles className="h-32 w-32" />
                  </div>
                  <h4 className="font-black text-sm uppercase tracking-widest flex items-center gap-1.5 text-indigo-100">
                    <BellRing className="h-4 w-4 animate-pulse" /> Tips & Assistance
                  </h4>
                  <p className="text-xs leading-relaxed text-indigo-100">
                    Use our **⚡ AI Smart Parse** inside the designates form to construct schedules instantly from voice or typed instructions!
                  </p>
                  <button 
                    onClick={() => setCurrentView('about')}
                    className="text-[10px] font-extrabold text-white bg-indigo-700/60 hover:bg-indigo-800 px-3 py-1.5 rounded-lg border border-indigo-500/30 inline-block transition-all"
                  >
                    Explore Documentation
                  </button>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* Kanban Board View */}
        {currentView === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onDuplicateTask={handleDuplicateTask}
            onEditTaskClick={handleEditTaskClick}
            onOpenNewTaskModal={() => {
              setEditingTask(null);
              setTaskModalOpen(true);
            }}
            onExportToCsv={handleExportToCsv}
          />
        )}

        {/* Calendar View */}
        {currentView === 'calendar' && (
          <CalendarView
            tasks={tasks}
            onOpenNewTaskModalWithDate={handleOpenNewTaskModalWithDate}
            onEditTaskClick={handleEditTaskClick}
          />
        )}

        {/* Analytics View */}
        {currentView === 'analytics' && (
          <AnalyticsView tasks={tasks} />
        )}

        {/* Admin Dashboard */}
        {currentView === 'admin' && (
          <AdminDashboard currentUser={userProfile} />
        )}

        {/* FAQs and About */}
        {currentView === 'about' && (
          <AboutFaqContact currentUser={userProfile} />
        )}

      </main>

      {/* Shared Task Creator modal */}
      <TaskFormModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
          setDefaultModalDate('');
        }}
        onSaveTask={handleSaveTask}
        editingTask={editingTask}
      />

    </div>
  );
}
