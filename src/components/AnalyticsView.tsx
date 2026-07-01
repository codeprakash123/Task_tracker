import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Percent, 
  RefreshCcw, 
  Loader2 
} from 'lucide-react';
import { Task, TaskPriority } from '../types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  BarChart, Bar
} from 'recharts';

interface AnalyticsViewProps {
  tasks: Task[];
}

export default function AnalyticsView({ tasks }: AnalyticsViewProps) {
  const [insights, setInsights] = useState<string[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);

  // Compute Metrics
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = tasks.filter(t => t.status === 'pending').length;
  const overdue = tasks.filter(t => {
    return t.status === 'pending' && t.dueDate && new Date(t.dueDate) < new Date();
  }).length;
  
  const highPriorityPending = tasks.filter(t => t.status === 'pending' && t.priority === 'high').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const stats = {
    total,
    completed,
    pending,
    overdue,
    highPriorityPending,
    completionRate
  };

  // 1. Priority Breakdown Data
  const highCount = tasks.filter(t => t.priority === 'high').length;
  const medCount = tasks.filter(t => t.priority === 'medium').length;
  const lowCount = tasks.filter(t => t.priority === 'low').length;

  const priorityData = [
    { name: 'High Priority', value: highCount, color: '#f43f5e' }, // rose-500
    { name: 'Medium Priority', value: medCount, color: '#f59e0b' }, // amber-500
    { name: 'Low Priority', value: lowCount, color: '#64748b' } // slate-500
  ].filter(d => d.value > 0);

  // 2. Category splits
  const categories = Array.from(new Set(tasks.map(t => t.category).filter(Boolean)));
  const categoryData = categories.map(cat => {
    const catTasks = tasks.filter(t => t.category === cat);
    return {
      name: cat,
      Completed: catTasks.filter(t => t.status === 'completed').length,
      Pending: catTasks.filter(t => t.status === 'pending').length
    };
  });

  // 3. Weekly Completion Trend (Simulated dates based on tasks created dates)
  // Group by day of week
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const trendData = daysOfWeek.map((day, idx) => {
    // Check if task completed or created on day of week
    const matchesCreated = tasks.filter(t => {
      const d = new Date(t.createdAt);
      return d.getDay() === idx;
    }).length;

    const matchesCompleted = tasks.filter(t => {
      if (t.status !== 'completed') return false;
      const d = new Date(t.updatedAt || t.createdAt);
      return d.getDay() === idx;
    }).length;

    return {
      name: day,
      Created: matchesCreated || 1, // support mock defaults if blank
      Completed: matchesCompleted || 0
    };
  });

  const fetchAiInsights = async () => {
    setLoadingInsights(true);
    setInsightsError(null);
    try {
      const response = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stats })
      });
      const data = await response.json();
      if (data.insights && Array.isArray(data.insights)) {
        setInsights(data.insights);
      } else if (data.error) {
        setInsightsError(data.error);
      }
    } catch (err) {
      setInsightsError("Failed to fetch productivity insights.");
    } finally {
      setLoadingInsights(false);
    }
  };

  useEffect(() => {
    fetchAiInsights();
  }, [tasks]);

  return (
    <div id="analytics-workspace" className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI Cards */}
        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4 md:p-5 flex items-center gap-4 shadow-2xs">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Completed</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white leading-tight">{completed}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4 md:p-5 flex items-center gap-4 shadow-2xs">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Pending</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white leading-tight">{pending}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4 md:p-5 flex items-center gap-4 shadow-2xs">
          <div className="p-3 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-xl">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Overdue</span>
            <span className="text-2xl font-black text-rose-600 dark:text-rose-400 leading-tight">{overdue}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4 md:p-5 flex items-center gap-4 shadow-2xs">
          <div className="p-3 bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 rounded-xl">
            <Percent className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Efficiency</span>
            <span className="text-2xl font-black text-teal-600 dark:text-teal-400 leading-tight">{completionRate}%</span>
          </div>
        </div>

      </div>

      {/* AI Advice section */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 p-8 text-indigo-500/20 pointer-events-none">
          <Sparkles className="h-40 w-40" />
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg md:text-xl font-black flex items-center gap-2">
              <Sparkles className="h-5 w-5 animate-pulse text-indigo-200" />
              Gemini AI Productivity Advisor
            </h3>
            <button
              onClick={fetchAiInsights}
              disabled={loadingInsights}
              className="p-1.5 hover:bg-white/10 rounded-xl transition-all"
              title="Recalculate Advisor Reports"
            >
              {loadingInsights ? <Loader2 className="h-4 w-4 animate-spin text-white" /> : <RefreshCcw className="h-4 w-4 text-white" />}
            </button>
          </div>

          {loadingInsights ? (
            <div className="py-6 flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-200" />
              <p className="text-xs font-semibold text-indigo-100">Consulting Gemini for productivity analytics...</p>
            </div>
          ) : insightsError ? (
            <p className="text-xs text-indigo-100 bg-black/15 p-3 rounded-xl">
              {insightsError}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {insights.map((tip, idx) => (
                <div key={idx} className="bg-white/10 hover:bg-white/15 transition-all p-4 rounded-2xl border border-white/10 flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-indigo-500/30 flex items-center justify-center text-xs font-black shrink-0">
                    {idx + 1}
                  </div>
                  <p className="text-xs font-semibold leading-relaxed text-indigo-50">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Priority Breakdown (Pie) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 shadow-2xs space-y-4 flex flex-col h-[320px]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Priority Breakdown
          </h3>
          <div className="flex-1 min-h-[200px]">
            {total === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No priority metrics</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} tasks`, 'Count']} />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Completion Trends (Area Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 shadow-2xs space-y-4 flex flex-col h-[320px] lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Weekly Activity Log (Tasks Created vs Completed)
          </h3>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '10px' }} />
                <YAxis stroke="#94a3b8" style={{ fontSize: '10px' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="Created" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorCreated)" />
                <Area type="monotone" dataKey="Completed" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorCompleted)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Analysis (Bar Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 shadow-2xs space-y-4 flex flex-col h-[320px] lg:col-span-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Category Segments Performance
          </h3>
          <div className="flex-1 min-h-[220px]">
            {categoryData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No categories mapped</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '11px', fontWeight: 'bold' }} />
                  <YAxis stroke="#94a3b8" style={{ fontSize: '10px' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                  <Bar dataKey="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Pending" fill="#818cf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
