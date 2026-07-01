import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Sparkles, 
  Plus, 
  Trash2, 
  UploadCloud, 
  Loader2, 
  Paperclip, 
  FileText,
  AlertCircle
} from 'lucide-react';
import { Task, SubTask, Attachment, RecurrenceType, TaskPriority } from '../types';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveTask: (taskData: Omit<Task, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  editingTask?: Task | null;
}

export default function TaskFormModal({
  isOpen,
  onClose,
  onSaveTask,
  editingTask
}: TaskFormModalProps) {
  const [nlpText, setNlpText] = useState('');
  const [nlpLoading, setNlpLoading] = useState(false);
  const [nlpError, setNlpError] = useState<string | null>(null);

  // Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Personal');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [reminder, setReminder] = useState<string>('');
  const [isPinned, setIsPinned] = useState(false);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [notes, setNotes] = useState('');
  
  // Tags Builder
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  
  // Subtasks Builder
  const [subtaskInput, setSubtaskInput] = useState('');
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  
  // Mock Attachments
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate ? editingTask.dueDate.substring(0, 10) : '');
      setReminder(editingTask.reminder ? editingTask.reminder.substring(11, 16) : '');
      setIsPinned(editingTask.isPinned || false);
      setIsRecurring(editingTask.isRecurring || false);
      setRecurrence(editingTask.recurrence || 'none');
      setTags(editingTask.tags || []);
      setSubtasks(editingTask.subtasks || []);
      setAttachments(editingTask.attachments || []);
      setNotes(editingTask.notes || '');
    } else {
      // Defaults
      setTitle('');
      setDescription('');
      setCategory('Personal');
      setPriority('medium');
      setDueDate(new Date().toISOString().substring(0, 10));
      setReminder('');
      setIsPinned(false);
      setIsRecurring(false);
      setRecurrence('none');
      setTags([]);
      setSubtasks([]);
      setAttachments([]);
      setNotes('');
    }
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  // AI-powered parsing of natural language task
  const handleNlpParse = async () => {
    if (!nlpText.trim()) return;
    setNlpLoading(true);
    setNlpError(null);
    try {
      const response = await fetch('/api/ai/nlp-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: nlpText })
      });
      const data = await response.json();
      if (data.taskData) {
        const parsed = data.taskData;
        if (parsed.title) setTitle(parsed.title);
        if (parsed.description) setDescription(parsed.description);
        if (parsed.priority) setPriority(parsed.priority);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.tags && Array.isArray(parsed.tags)) setTags(parsed.tags);
        if (parsed.dueDate) {
          setDueDate(parsed.dueDate.substring(0, 10));
        }
        setNlpText('');
      } else if (data.error) {
        setNlpError(data.error);
      }
    } catch (err: any) {
      setNlpError("Failed to communicate with parsing endpoint.");
    } finally {
      setNlpLoading(false);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags(tags.filter((_, i) => i !== indexToRemove));
  };

  const handleAddSubtask = () => {
    if (subtaskInput.trim()) {
      const newSub: SubTask = {
        id: `sub-${Date.now()}`,
        title: subtaskInput.trim(),
        isCompleted: false
      };
      setSubtasks([...subtasks, newSub]);
      setSubtaskInput('');
    }
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter(s => s.id !== id));
  };

  // Drag and Drop Attachment handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      addMockAttachment(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      addMockAttachment(e.target.files[0]);
    }
  };

  const addMockAttachment = (file: File) => {
    const newAtt: Attachment = {
      id: `att-${Date.now()}`,
      name: file.name,
      type: file.type || 'application/octet-stream',
      url: '#', // local mockup url
      size: file.size
    };
    setAttachments([...attachments, newAtt]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Build ISO Date-Time or full date string safely
    const isoDueDate = dueDate ? new Date(dueDate).toISOString() : new Date().toISOString();
    let isoReminder: string | null = null;
    if (reminder && dueDate) {
      isoReminder = new Date(`${dueDate}T${reminder}:00`).toISOString();
    }

    onSaveTask({
      title: title.trim(),
      description: description.trim(),
      status: editingTask ? editingTask.status : 'pending',
      priority,
      category,
      dueDate: isoDueDate,
      reminder: isoReminder,
      isPinned,
      isRecurring,
      recurrence: isRecurring ? recurrence : 'none',
      tags,
      subtasks,
      notes: notes.trim(),
      attachments
    });

    onClose();
  };

  return (
    <div id="modal-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 flex items-center justify-center p-4 backdrop-blur-xs">
      <div id="modal-container" className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-6 md:p-8 space-y-6">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            {editingTask ? '📝 Edit Workspace Task' : '✨ Designate New Task'}
          </h3>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* NLP Parsing Row */}
        {!editingTask && (
          <div className="bg-gradient-to-r from-indigo-50/50 to-indigo-50/20 dark:from-indigo-950/20 dark:to-indigo-950/10 p-4 rounded-2xl border border-indigo-50 dark:border-indigo-950/40 space-y-3">
            <label htmlFor="nlp-prompt-input" className="block text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 animate-pulse" />
              AI Natural Language Parser (Voice/Text Input)
            </label>
            <div className="flex gap-2">
              <input
                id="nlp-prompt-input"
                type="text"
                value={nlpText}
                onChange={(e) => setNlpText(e.target.value)}
                placeholder="e.g., Study React modules tomorrow at 4pm with high priority and tag studies"
                className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 dark:text-white focus:ring-1 focus:ring-indigo-500"
              />
              <button
                id="btn-nlp-parse"
                type="button"
                onClick={handleNlpParse}
                disabled={nlpLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-xl flex items-center gap-1.5 transition-colors shrink-0 disabled:opacity-50"
              >
                {nlpLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : '⚡ Parse'}
              </button>
            </div>
            {nlpError && (
              <div id="nlp-error-banner" className="text-xs text-rose-500 font-medium flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                <span>{nlpError}</span>
              </div>
            )}
          </div>
        )}

        {/* Main form */}
        <form onSubmit={handleFormSubmit} className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div className="md:col-span-2">
              <label htmlFor="form-title" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Task Title *</label>
              <input
                id="form-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task description short summaries"
                className="block w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500 text-sm"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label htmlFor="form-desc" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Task Description</label>
              <textarea
                id="form-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details of the work required..."
                rows={2}
                className="block w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500 text-sm"
              />
            </div>

            {/* Category selection */}
            <div>
              <label htmlFor="form-category" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Category</label>
              <select
                id="form-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="block w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500 text-sm"
              >
                <option value="Personal">🏠 Personal</option>
                <option value="Work">💼 Work</option>
                <option value="Finance">💰 Finance</option>
                <option value="Health">🍏 Health</option>
                <option value="Education">🎓 Education</option>
              </select>
            </div>

            {/* Priority selection */}
            <div>
              <label htmlFor="form-priority" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Priority</label>
              <select
                id="form-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="block w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500 text-sm"
              >
                <option value="low">🔵 Low Priority</option>
                <option value="medium">🟡 Medium Priority</option>
                <option value="high">🔴 High Priority</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label htmlFor="form-due-date" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Due Date</label>
              <input
                id="form-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="block w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500 text-sm"
              />
            </div>

            {/* Reminder Time */}
            <div>
              <label htmlFor="form-reminder" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Reminder Time</label>
              <input
                id="form-reminder"
                type="time"
                value={reminder}
                onChange={(e) => setReminder(e.target.value)}
                className="block w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>

          {/* Subtasks Builder */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Subtasks Checklist</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={subtaskInput}
                onChange={(e) => setSubtaskInput(e.target.value)}
                placeholder="Add steps to complete..."
                className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 text-xs font-bold px-3 rounded-xl flex items-center gap-1"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            
            {subtasks.length > 0 && (
              <div className="mt-2 space-y-1.5 p-2 bg-slate-50 dark:bg-slate-800/20 rounded-xl">
                {subtasks.map(sub => (
                  <div key={sub.id} className="flex items-center justify-between bg-white dark:bg-slate-850 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">{sub.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(sub.id)}
                      className="text-slate-400 hover:text-rose-500 p-0.5 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tags Builder */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Tags / Labels</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="e.g. project, research"
                className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 text-xs font-bold px-3 rounded-xl flex items-center gap-1"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((tag, i) => (
                  <span key={i} className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 dark:bg-indigo-950/25 dark:text-indigo-300 px-2 py-0.5 rounded-md">
                    #{tag}
                    <button type="button" onClick={() => handleRemoveTag(i)} className="hover:text-rose-600 ml-1">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Recurrence Settings */}
          <div className="bg-slate-50 dark:bg-slate-800/30 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="recurring-toggle" className="text-xs font-bold text-slate-700 dark:text-slate-300">🔁 Recurring Task Scheduler</label>
              <input
                id="recurring-toggle"
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
            </div>
            {isRecurring && (
              <div className="grid grid-cols-2 gap-2 animate-fadeIn">
                <div>
                  <label htmlFor="recurrence-type" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Frequency</label>
                  <select
                    id="recurrence-type"
                    value={recurrence}
                    onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
                    className="block w-full p-2 border border-slate-200 dark:border-slate-850 dark:bg-slate-900 dark:text-white rounded-lg text-xs"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Notes Input */}
          <div>
            <label htmlFor="form-notes" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Notes & Scratchpad</label>
            <textarea
              id="form-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional scribbles or quick notes..."
              rows={1}
              className="block w-full px-3 py-2 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-white rounded-xl text-xs focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Attachments Drag/Drop Upload Area */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Attachments (Upload Mock / Drag & Drop)</label>
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all ${
                dragActive 
                  ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20' 
                  : 'border-slate-200 hover:border-indigo-400 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/40'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              <UploadCloud className="h-7 w-7 text-slate-400 mx-auto mb-1.5" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Drag files here or click to upload</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Supports PDF, Excel, PNG, CSV, etc.</p>
            </div>

            {attachments.length > 0 && (
              <div className="mt-2 space-y-1">
                {attachments.map(att => (
                  <div key={att.id} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800/20 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                      <Paperclip className="h-3.5 w-3.5 text-indigo-500" />
                      {att.name} <span className="text-[10px] text-slate-400">({Math.round(att.size / 1024)} KB)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachments(attachments.filter(a => a.id !== att.id))}
                      className="text-slate-400 hover:text-rose-500 p-0.5 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              id="btn-save-task"
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all shrink-0"
            >
              {editingTask ? 'Save Changes' : 'Publish Task'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
