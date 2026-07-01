import React, { useState } from 'react';
import { 
  Pin, 
  Trash2, 
  Edit3, 
  Copy, 
  Archive, 
  RotateCcw, 
  Sparkles, 
  Calendar, 
  CheckSquare, 
  Square,
  Paperclip,
  Paperclip as AttachmentIcon,
  Tag,
  Clock,
  Loader2,
  FileText
} from 'lucide-react';
import { Task, SubTask } from '../types';

interface TaskCardProps {
  key?: string | number;
  task: Task;
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onDuplicateTask: (task: Task) => void;
  onEditTaskClick: (task: Task) => void;
}

export default function TaskCard({
  task,
  onUpdateTask,
  onDeleteTask,
  onDuplicateTask,
  onEditTaskClick
}: TaskCardProps) {
  const [aiLoading, setAiLoading] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(true);

  const completedSubtasks = task.subtasks.filter(s => s.isCompleted).length;
  const totalSubtasks = task.subtasks.length;
  const subtaskPercentage = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const isOverdue = task.status === 'pending' && task.dueDate && new Date(task.dueDate) < new Date();

  // Helper to trigger AI Suggestion for Subtasks
  const handleAiSuggestSubtasks = async () => {
    setAiLoading(true);
    try {
      const response = await fetch('/api/ai/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: task.title, description: task.description })
      });
      const data = await response.json();
      if (data.subtasks && Array.isArray(data.subtasks)) {
        // Convert strings to SubTask objects
        const newSubtasks: SubTask[] = data.subtasks.map((stName: string, i: number) => ({
          id: `ai-${Date.now()}-${i}`,
          title: stName,
          isCompleted: false
        }));
        
        // Merge with existing or overwrite
        onUpdateTask(task.id, {
          subtasks: [...task.subtasks, ...newSubtasks]
        });
      } else if (data.error) {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to connect to AI suggestions endpoint.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleToggleSubtask = (subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map(s => {
      if (s.id === subtaskId) {
        return { ...s, isCompleted: !s.isCompleted };
      }
      return s;
    });
    onUpdateTask(task.id, { subtasks: updatedSubtasks });
  };

  const handleToggleStatus = () => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    onUpdateTask(task.id, { status: newStatus });
  };

  const priorityColors = {
    high: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800',
    medium: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800',
    low: 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
  };

  return (
    <div 
      id={`task-card-${task.id}`}
      className={`group relative bg-white dark:bg-slate-850 rounded-2xl border transition-all duration-250 p-5 ${
        task.isPinned 
          ? 'border-indigo-200 dark:border-indigo-900 shadow-md shadow-indigo-50/10' 
          : 'border-slate-150 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm hover:shadow-md'
      }`}
    >
      {/* Header Info */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <button 
            onClick={handleToggleStatus}
            className="mt-1 text-slate-400 hover:text-indigo-600 dark:text-slate-600 dark:hover:text-indigo-400 transition-colors shrink-0"
          >
            {task.status === 'completed' ? (
              <CheckSquare className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            ) : (
              <Square className="h-5 w-5" />
            )}
          </button>
          
          <div>
            <h4 className={`font-semibold text-slate-900 dark:text-white leading-snug break-words pr-4 ${task.status === 'completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
              {task.title}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 break-words">
              {task.description || "No description provided."}
            </p>
          </div>
        </div>

        {/* Action icons row visible on hover / tap */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onUpdateTask(task.id, { isPinned: !task.isPinned })}
            className={`p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${
              task.isPinned ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-300 dark:text-slate-600 group-hover:text-slate-400'
            }`}
            title={task.isPinned ? "Unpin Task" : "Pin Task"}
          >
            <Pin className="h-4 w-4" />
          </button>
          
          <button
            onClick={() => onEditTaskClick(task.id as any)} // fallback triggered up
            className="p-1.5 text-slate-300 dark:text-slate-600 group-hover:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            title="Edit Task"
          >
            <Edit3 className="h-4 w-4" />
          </button>

          <button
            onClick={() => onDuplicateTask(task)}
            className="p-1.5 text-slate-300 dark:text-slate-600 group-hover:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            title="Duplicate Task"
          >
            <Copy className="h-4 w-4" />
          </button>

          <button
            onClick={() => onUpdateTask(task.id, { status: task.status === 'archived' ? 'pending' : 'archived' })}
            className="p-1.5 text-slate-300 dark:text-slate-600 group-hover:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            title={task.status === 'archived' ? 'Restore from Archive' : 'Archive Task'}
          >
            {task.status === 'archived' ? <RotateCcw className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
          </button>

          <button
            onClick={() => onDeleteTask(task.id)}
            className="p-1.5 text-slate-300 dark:text-slate-600 group-hover:text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            title="Delete Task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Badges and pills */}
      <div className="flex flex-wrap items-center gap-2 mt-4">
        {/* Priority Badge */}
        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${priorityColors[task.priority]}`}>
          {task.priority} Priority
        </span>

        {/* Category Pill */}
        {task.category && (
          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 dark:bg-indigo-950/20 dark:text-indigo-300 px-2 py-0.5 rounded-md">
            📁 {task.category}
          </span>
        )}

        {/* Recurrence Indicator */}
        {task.isRecurring && (
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400 px-2 py-0.5 rounded-md animate-pulse">
            🔁 {task.recurrence}
          </span>
        )}
      </div>

      {/* Subtasks Section */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
          <span>Checklist ({completedSubtasks}/{totalSubtasks})</span>
          <span>{subtaskPercentage}%</span>
        </div>
        
        {/* Progress Bar */}
        {totalSubtasks > 0 && (
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mb-3">
            <div 
              className="bg-indigo-600 h-full rounded-full transition-all duration-300" 
              style={{ width: `${subtaskPercentage}%` }}
            ></div>
          </div>
        )}

        {/* Individual Subtasks List */}
        {showSubtasks && totalSubtasks > 0 && (
          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
            {task.subtasks.map(sub => (
              <div 
                key={sub.id} 
                className="flex items-center justify-between gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg group/sub hover:bg-slate-100/50"
              >
                <button
                  onClick={() => handleToggleSubtask(sub.id)}
                  className="flex items-center gap-2 text-left text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <span className="shrink-0 text-slate-400">
                    {sub.isCompleted ? (
                      <CheckSquare className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </span>
                  <span className={`${sub.isCompleted ? 'line-through text-slate-400' : ''}`}>
                    {sub.title}
                  </span>
                </button>
                <button
                  onClick={() => {
                    const filtered = task.subtasks.filter(s => s.id !== sub.id);
                    onUpdateTask(task.id, { subtasks: filtered });
                  }}
                  className="p-1 text-slate-300 hover:text-rose-500 rounded transition-colors group-hover/sub:opacity-100 opacity-0"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* AI suggest trigger or subtask placeholder */}
        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={handleAiSuggestSubtasks}
            disabled={aiLoading}
            className="flex items-center gap-1 px-3 py-1.5 border border-indigo-100 text-[11px] font-bold text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50 rounded-xl transition-all disabled:opacity-50"
          >
            {aiLoading ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3" />
                💡 AI Suggest Subtasks
              </>
            )}
          </button>

          {totalSubtasks > 0 && (
            <button
              onClick={() => setShowSubtasks(!showSubtasks)}
              className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 px-2 py-1"
            >
              {showSubtasks ? "Collapse List" : "Expand List"}
            </button>
          )}
        </div>
      </div>

      {/* Notes / Details Preview if existing */}
      {task.notes && (
        <div className="mt-4 p-2.5 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800 flex gap-2">
          <FileText className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed italic">
            {task.notes}
          </div>
        </div>
      )}

      {/* Attachments Section */}
      {task.attachments && task.attachments.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {task.attachments.map(att => (
            <div 
              key={att.id} 
              className="flex items-center gap-1 px-2.5 py-1 bg-indigo-50/30 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-[10px] text-slate-600 dark:text-slate-300 max-w-full"
            >
              <Paperclip className="h-3 w-3 text-indigo-500 shrink-0" />
              <span className="truncate max-w-[120px]" title={att.name}>{att.name}</span>
              <span className="text-slate-400 font-normal">({Math.round(att.size / 1024)} KB)</span>
            </div>
          ))}
        </div>
      )}

      {/* Footer Info: Dates */}
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-semibold text-slate-400 dark:text-slate-500">
        <span className={`flex items-center gap-1 ${isOverdue ? 'text-rose-600 dark:text-rose-400 font-bold animate-pulse' : ''}`}>
          <Calendar className="h-3 w-3" />
          Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
        </span>
        {task.reminder && (
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Remind: {new Date(task.reminder).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </span>
        )}
      </div>

    </div>
  );
}
