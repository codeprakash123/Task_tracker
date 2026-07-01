import React, { useState } from 'react';
import { HelpCircle, Heart, PhoneCall, CheckCircle, Loader2 } from 'lucide-react';
import { db, addDoc, collection } from '../lib/firebase';
import { UserProfile } from '../types';

interface AboutFaqContactProps {
  currentUser: UserProfile;
}

export default function AboutFaqContact({ currentUser }: AboutFaqContactProps) {
  const [activeTab, setActiveTab] = useState<'about' | 'faq' | 'contact'>('about');
  
  // Feedback Form State
  const [category, setCategory] = useState('Suggestion');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'feedback'), {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        category,
        message: message.trim(),
        rating,
        createdAt: new Date().toISOString()
      });

      // Log activity
      await addDoc(collection(db, 'activity_logs'), {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        action: 'Submitted Feedback',
        details: `Submitted a ${rating}-star ${category} report`,
        timestamp: new Date().toISOString()
      });

      setSuccess(true);
      setMessage('');
      setRating(5);
    } catch (err) {
      alert("Failed to deliver feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    { q: "How do I parse a task using natural language?", a: "Inside the 'Add Task' modal, enter a conversational sentence (e.g., 'Study Node.js tomorrow at 3pm with high priority and tag backend') and click '⚡ Parse'. The AI automatically populates the form attributes for you!" },
    { q: "What does the '💡 AI Suggest Subtasks' button do?", a: "Clicking this button on any task card directs the title and description to Gemini. It returns 3 to 5 actionable subtasks/checklists which are appended to your task immediately." },
    { q: "Can I manage tasks offline?", a: "Yes! The application runs with persistent offline state. Any updates you make while offline are queued and synchronized automatically the moment your connectivity is restored." },
    { q: "How do I access the Admin Dashboard?", a: "On the Authentication login screen, simply select 'System Admin' from the active choice panel before signing in or launching Guest Mode." }
  ];

  return (
    <div id="info-workspace" className="space-y-6">
      
      {/* Tab controls */}
      <div className="flex bg-slate-100 dark:bg-slate-800 rounded-2xl p-1 gap-1 border border-slate-200/25 max-w-sm">
        <button
          onClick={() => setActiveTab('about')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'about' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-xs' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'}`}
        >
          About Platform
        </button>
        <button
          onClick={() => setActiveTab('faq')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'faq' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-xs' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'}`}
        >
          <HelpCircle className="h-4 w-4" /> FAQs
        </button>
        <button
          onClick={() => setActiveTab('contact')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'contact' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-xs' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'}`}
        >
          <PhoneCall className="h-4 w-4" /> Contact
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 md:p-8 shadow-2xs">
        
        {activeTab === 'about' && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">TaskTracker Platform</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Designed to boost professional output, this platform leverages full-stack architectures to simplify goals. Incorporating AI assistants, real-time persistence, and advanced data visualization, managing timelines becomes secondary.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-slate-150 dark:border-slate-800 rounded-2xl space-y-1.5">
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Tech Stack</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  React 19, Vite, Express Node Server, Tailwind CSS, Recharts for visual intelligence, and Motion.
                </p>
              </div>
              <div className="p-4 border border-slate-150 dark:border-slate-800 rounded-2xl space-y-1.5">
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Offline Support</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Engineered with persistent local caches, data is updated locally and synchronized to Firestore.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="space-y-6">
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">Frequently Answered Queries</h3>
            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-850/50 rounded-2xl border border-slate-150 dark:border-slate-800 space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white">Q: {faq.q}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="space-y-6 max-w-xl">
            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Platform Feedback Center</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Let us know how we can improve your task tracker workspace experience.</p>
            </div>

            {success ? (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-2xl space-y-2 text-center animate-fadeIn">
                <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto" />
                <h4 className="font-bold text-sm">Feedback Logged Successfully!</h4>
                <p className="text-xs">Your notes have been sent. Administrators can view details in the Ops panel.</p>
                <button
                  onClick={() => setSuccess(false)}
                  className="text-xs text-indigo-600 font-bold hover:underline"
                >
                  Submit Another Report
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitFeedback} className="space-y-4">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fb-cat" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Feedback Category</label>
                    <select
                      id="fb-cat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="block w-full p-2 text-xs border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="Suggestion">💡 Suggestion</option>
                      <option value="Bug Report">🐛 Bug Report</option>
                      <option value="Question">❓ Question</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="fb-rating" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Rating</label>
                    <select
                      id="fb-rating"
                      value={rating}
                      onChange={(e) => setRating(parseInt(e.target.value))}
                      className="block w-full p-2 text-xs border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                      <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                      <option value={3}>⭐⭐⭐ (3/5)</option>
                      <option value={2}>⭐⭐ (2/5)</option>
                      <option value={1}>⭐ (1/5)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="fb-msg" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Message Content</label>
                  <textarea
                    id="fb-msg"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your feedback details here..."
                    className="block w-full p-3 text-xs border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-5 rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Deliver Report'}
                </button>

              </form>
            )}

          </div>
        )}

      </div>

    </div>
  );
}
