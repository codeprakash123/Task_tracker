import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Terminal, 
  Activity, 
  Plus, 
  Megaphone, 
  Trash2, 
  Heart, 
  Cpu, 
  Database, 
  CheckCircle2, 
  Send,
  Loader2
} from 'lucide-react';
import { 
  db,
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc 
} from '../lib/firebase';
import { UserProfile, ActivityLog, Feedback, SystemAnnouncement } from '../types';

interface AdminDashboardProps {
  currentUser: UserProfile;
}

export default function AdminDashboard({ currentUser }: AdminDashboardProps) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [announcements, setAnnouncements] = useState<SystemAnnouncement[]>([]);
  
  // States for writing new announcement
  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceContent, setAnnounceContent] = useState('');
  
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'feedback' | 'system'>('users');
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Users
      const usersSnap = await getDocs(collection(db, 'users'));
      const usersList: UserProfile[] = [];
      usersSnap.forEach(d => {
        usersList.push(d.data() as UserProfile);
      });
      setUsers(usersList);

      // 2. Fetch Activity Logs
      const logsSnap = await getDocs(collection(db, 'activity_logs'));
      const logsList: ActivityLog[] = [];
      logsSnap.forEach(d => {
        logsList.push({ id: d.id, ...d.data() } as ActivityLog);
      });
      // Sort newest logs first
      logsList.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setLogs(logsList);

      // 3. Fetch Feedbacks
      const feedbacksSnap = await getDocs(collection(db, 'feedback'));
      const feedbacksList: Feedback[] = [];
      feedbacksSnap.forEach(d => {
        feedbacksList.push({ id: d.id, ...d.data() } as Feedback);
      });
      setFeedbacks(feedbacksList);

      // 4. Fetch Announcements
      const announcementsSnap = await getDocs(collection(db, 'announcements'));
      const announcementsList: SystemAnnouncement[] = [];
      announcementsSnap.forEach(d => {
        announcementsList.push({ id: d.id, ...d.data() } as SystemAnnouncement);
      });
      setAnnouncements(announcementsList);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleUserRole = async (targetUser: UserProfile) => {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    try {
      await updateDoc(doc(db, 'users', targetUser.uid), { role: nextRole });
      
      // Log Action
      await addDoc(collection(db, 'activity_logs'), {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        action: 'Updated User Role',
        details: `Promoted/demoted ${targetUser.email} to ${nextRole}`,
        timestamp: new Date().toISOString()
      });

      fetchData();
    } catch (err) {
      alert("Failed to update user privilege.");
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announceTitle.trim() || !announceContent.trim()) return;

    try {
      await addDoc(collection(db, 'announcements'), {
        title: announceTitle.trim(),
        content: announceContent.trim(),
        createdAt: new Date().toISOString(),
        createdBy: currentUser.displayName
      });

      // Log action
      await addDoc(collection(db, 'activity_logs'), {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        action: 'Created Announcement',
        details: `Created system announcement: "${announceTitle}"`,
        timestamp: new Date().toISOString()
      });

      setAnnounceTitle('');
      setAnnounceContent('');
      fetchData();
    } catch (err) {
      alert("Failed to post system announcement.");
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'announcements', id));
      fetchData();
    } catch (err) {
      alert("Failed to delete announcement.");
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'feedback', id));
      fetchData();
    } catch (err) {
      alert("Failed to delete feedback.");
    }
  };

  return (
    <div id="admin-workspace" className="space-y-6">
      
      {/* Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 border border-slate-800 flex flex-col md:flex-row gap-6 items-center justify-between">
        <div className="space-y-1.5 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/20 text-amber-400 font-bold text-[10px] rounded-full uppercase tracking-wider">
            🛡️ Administrative Mode Active
          </div>
          <h2 className="text-xl md:text-2xl font-black tracking-tight leading-tight">
            System Operations Panel
          </h2>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed font-medium">
            Review live audits, optimize database scopes, customize announcements, and manage active platform accounts.
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 font-bold text-xs text-white px-5 py-2.5 rounded-xl transition-colors shadow-sm cursor-pointer"
        >
          {loading ? 'Refreshing Logs...' : 'Synchronize Logs'}
        </button>
      </div>

      {/* Selector Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-800 rounded-2xl p-1 gap-1 border border-slate-200/20 max-w-md">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'users' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-xs' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'}`}
        >
          <Users className="h-4 w-4" /> Users
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'logs' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-xs' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'}`}
        >
          <Terminal className="h-4 w-4" /> Audits
        </button>
        <button
          onClick={() => setActiveTab('feedback')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'feedback' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-xs' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'}`}
        >
          <Heart className="h-4 w-4" /> Feedbacks
        </button>
        <button
          onClick={() => setActiveTab('system')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'system' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-xs' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'}`}
        >
          <Cpu className="h-4 w-4" /> Telemetry
        </button>
      </div>

      {/* Main Admin View Cards */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-2xs">
        
        {loading && (
          <div className="py-20 flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
            <p className="text-xs text-slate-400 font-semibold">Aligning cloud datasets...</p>
          </div>
        )}

        {!loading && activeTab === 'users' && (
          /* Users Management list */
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Users className="h-4 w-4 text-indigo-500" />
                Active Platform Directory ({users.length})
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-850">
                  <tr>
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Account</th>
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Display Name</th>
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role Privilege</th>
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Registered At</th>
                    <th className="px-6 py-3 text-right text-[10px] font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-50 dark:divide-slate-800/40 text-xs text-slate-700 dark:text-slate-300">
                  {users.map(u => (
                    <tr key={u.uid} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                      <td className="px-6 py-4 font-bold truncate max-w-[200px]">{u.email}</td>
                      <td className="px-6 py-4 font-medium">{u.displayName || 'No name'}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full font-bold text-[9px] uppercase tracking-wider ${u.role === 'admin' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}</td>
                      <td className="px-6 py-4 text-right">
                        {u.uid !== currentUser.uid && (
                          <button
                            onClick={() => handleToggleUserRole(u)}
                            className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            Toggle Role
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!loading && activeTab === 'logs' && (
          /* Live audit logs */
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-emerald-500" />
                Live System Audit Logs ({logs.length})
              </h3>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-2 font-mono text-[11px]">
              {logs.length === 0 ? (
                <p className="text-slate-400 text-center py-12 font-sans text-xs">No administrative logging statements reported</p>
              ) : (
                logs.map(log => (
                  <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-850 border border-slate-200/50 dark:border-slate-800 rounded-xl space-y-1">
                    <div className="flex justify-between text-slate-400">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">[{log.action.toUpperCase()}]</span>
                      <span>{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 font-semibold">{log.details}</p>
                    <div className="text-[10px] text-slate-400 flex justify-between">
                      <span>Operator: {log.userEmail}</span>
                      <span>ID: {log.userId?.substring(0, 8)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {!loading && activeTab === 'feedback' && (
          /* User feedback viewing */
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Heart className="h-4 w-4 text-rose-500 animate-pulse" />
                User Contact & Feedback Logs ({feedbacks.length})
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {feedbacks.length === 0 ? (
                <div className="col-span-2 text-center py-12">
                  <p className="text-xs text-slate-400">No contact messages reported</p>
                </div>
              ) : (
                feedbacks.map(fb => (
                  <div key={fb.id} className="p-4 bg-slate-50 dark:bg-slate-850/50 border border-slate-150 dark:border-slate-800 rounded-2xl relative space-y-2">
                    <button
                      onClick={() => handleDeleteFeedback(fb.id!)}
                      className="absolute top-3 right-3 text-slate-400 hover:text-rose-600"
                      title="Delete Feedback"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    
                    <div className="flex justify-between items-center pr-6">
                      <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/30 px-2 py-0.5 rounded-md uppercase tracking-wider">{fb.category}</span>
                      <span className="text-amber-500 font-bold text-xs">{"★".repeat(fb.rating)}{"☆".repeat(5-fb.rating)}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed break-words pr-2">
                      "{fb.message}"
                    </p>
                    <div className="text-[10px] text-slate-400 font-semibold pt-2 border-t border-slate-100 dark:border-slate-800/50 flex justify-between">
                      <span>Sender: {fb.userEmail}</span>
                      <span>{fb.createdAt ? new Date(fb.createdAt).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {!loading && activeTab === 'system' && (
          /* System telemetries & announcements creator */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* Telemetry panel */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Live Services Telemetry</h4>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 border border-slate-150 dark:border-slate-800 rounded-xl space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Database Link</span>
                  <p className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1">
                    <Database className="h-3.5 w-3.5 text-emerald-500" /> Connected
                  </p>
                </div>
                <div className="p-3 border border-slate-150 dark:border-slate-800 rounded-xl space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Server CPU</span>
                  <p className="text-xs font-black text-slate-900 dark:text-white">0.05% Cores</p>
                </div>
                <div className="p-3 border border-slate-150 dark:border-slate-800 rounded-xl space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Latency</span>
                  <p className="text-xs font-black text-slate-900 dark:text-white">4.2 ms (Vite)</p>
                </div>
                <div className="p-3 border border-slate-150 dark:border-slate-800 rounded-xl space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Memory Alloc</span>
                  <p className="text-xs font-black text-slate-900 dark:text-white">128 MB / 512</p>
                </div>
              </div>

              {/* Announcements lists */}
              <div className="space-y-3 pt-2">
                <h5 className="text-[10px] font-bold uppercase text-slate-400">System Broadcasts</h5>
                {announcements.length === 0 ? (
                  <p className="text-xs text-slate-400">No active broadcasts</p>
                ) : (
                  announcements.map(ann => (
                    <div key={ann.id} className="p-3 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-start gap-2">
                      <div className="space-y-1">
                        <h6 className="text-xs font-bold text-slate-800 dark:text-white">{ann.title}</h6>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{ann.content}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteAnnouncement(ann.id!)}
                        className="text-slate-400 hover:text-rose-500 p-0.5 rounded"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Post announcements form */}
            <div className="bg-slate-50 dark:bg-slate-850/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Megaphone className="h-4 w-4 text-indigo-500" />
                Publish Global Announcement
              </h4>
              <form onSubmit={handlePostAnnouncement} className="space-y-3">
                <div>
                  <label htmlFor="ann-title" className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Headline</label>
                  <input
                    id="ann-title"
                    type="text"
                    required
                    value={announceTitle}
                    onChange={(e) => setAnnounceTitle(e.target.value)}
                    placeholder="e.g., Scheduled Platform Maintenance"
                    className="block w-full p-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 text-xs rounded-lg text-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="ann-content" className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Message Content</label>
                  <textarea
                    id="ann-content"
                    required
                    value={announceContent}
                    onChange={(e) => setAnnounceContent(e.target.value)}
                    placeholder="Enter broadcast specifics for standard operators..."
                    rows={3}
                    className="block w-full p-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 text-xs rounded-lg text-slate-800 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Send className="h-3.5 w-3.5" /> Broadcast Message
                </button>
              </form>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
