import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  SlidersHorizontal, 
  Plus, 
  Kanban as KanbanIcon, 
  List as ListIcon, 
  ArrowUpDown, 
  FileDown 
} from 'lucide-react';
import { Task, TaskStatus, TaskPriority } from '../types';
import TaskCard from './TaskCard';

interface KanbanBoardProps {
  tasks: Task[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onDuplicateTask: (task: Task) => void;
  onEditTaskClick: (task: Task) => void;
  onOpenNewTaskModal: () => void;
  onExportToCsv: () => void;
}

export default function KanbanBoard({
  tasks,
  onUpdateTask,
  onDeleteTask,
  onDuplicateTask,
  onEditTaskClick,
  onOpenNewTaskModal,
  onExportToCsv
}: KanbanBoardProps) {
  const [viewType, setViewType] = useState<'kanban' | 'list'>('kanban');
  
  // Filtering & Sorting states
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'createdAt'>('dueDate');

  // Helper to extract unique categories and tags across all user tasks
  const uniqueCategories = Array.from(new Set(tasks.map(t => t.category).filter(Boolean)));
  const uniqueTags = Array.from(new Set(tasks.flatMap(t => t.tags || []).filter(Boolean)));

  // Filter & Sort Tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.notes.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || task.category === categoryFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesTag = tagFilter === 'all' || task.tags.includes(tagFilter);
    return matchesSearch && matchesCategory && matchesPriority && matchesTag;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'dueDate') {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    if (sortBy === 'priority') {
      const pLevel = { high: 3, medium: 2, low: 1 };
      return pLevel[b.priority] - pLevel[a.priority];
    }
    if (sortBy === 'createdAt') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return 0;
  });

  const getColumnTasks = (status: TaskStatus) => {
    return sortedTasks.filter(t => t.status === status);
  };

  const columns: { id: TaskStatus; label: string; bg: string; border: string; text: string }[] = [
    { id: 'pending', label: 'Pending Active', bg: 'bg-slate-50 dark:bg-slate-900/40', border: 'border-slate-100 dark:border-slate-800', text: 'text-slate-800 dark:text-slate-200' },
    { id: 'completed', label: 'Completed Completed', bg: 'bg-emerald-50/20 dark:bg-emerald-950/10', border: 'border-emerald-100/40 dark:border-emerald-900/20', text: 'text-emerald-800 dark:text-emerald-300' },
    { id: 'archived', label: 'Archived Backlog', bg: 'bg-rose-50/10 dark:bg-rose-950/5', border: 'border-rose-100/20 dark:border-rose-900/10', text: 'text-rose-800 dark:text-rose-400' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Control panel bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4 md:p-5 flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search tasks, descriptions, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-850 dark:bg-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Filters and Utilities */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/40 px-2.5 py-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Cat:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs font-semibold bg-transparent border-none focus:ring-0 p-0 text-slate-600 dark:text-slate-300 dark:bg-slate-800"
            >
              <option value="all">All Categories</option>
              {uniqueCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/40 px-2.5 py-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Pri:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              className="text-xs font-semibold bg-transparent border-none focus:ring-0 p-0 text-slate-600 dark:text-slate-300 dark:bg-slate-800"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low Only</option>
              <option value="medium">Medium Only</option>
              <option value="high">High Only</option>
            </select>
          </div>

          {/* Tag Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/40 px-2.5 py-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tag:</span>
            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="text-xs font-semibold bg-transparent border-none focus:ring-0 p-0 text-slate-600 dark:text-slate-300 dark:bg-slate-800"
            >
              <option value="all">All Tags</option>
              {uniqueTags.map(tag => (
                <option key={tag} value={tag}>#{tag}</option>
              ))}
            </select>
          </div>

          {/* Sort trigger */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/40 px-2.5 py-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs font-semibold bg-transparent border-none focus:ring-0 p-0 text-slate-600 dark:text-slate-300 dark:bg-slate-800"
            >
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority level</option>
              <option value="createdAt">Created date</option>
            </select>
          </div>

          {/* View Toggle (Kanban vs List) */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 border border-slate-200/40 dark:border-slate-700">
            <button
              onClick={() => setViewType('kanban')}
              className={`p-1.5 rounded-lg transition-all ${viewType === 'kanban' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'}`}
              title="Kanban Columns View"
            >
              <KanbanIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewType('list')}
              className={`p-1.5 rounded-lg transition-all ${viewType === 'list' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs' : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'}`}
              title="Structured List View"
            >
              <ListIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Export to CSV Button */}
          <button
            onClick={onExportToCsv}
            className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300"
            title="Export Workspace to CSV"
          >
            <FileDown className="h-4 w-4" />
          </button>

          {/* Add New Task button */}
          <button
            onClick={onOpenNewTaskModal}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Task
          </button>

        </div>
      </div>

      {/* Main tasks container */}
      {viewType === 'kanban' ? (
        /* Visual Kanban Grid Columns */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {columns.map(col => {
            const columnTasks = getColumnTasks(col.id);
            return (
              <div 
                key={col.id} 
                className={`rounded-2xl border ${col.border} ${col.bg} p-4 md:p-5 space-y-4 min-h-[500px]`}
              >
                <div className="flex items-center justify-between">
                  <h3 className={`font-bold text-sm uppercase tracking-wider ${col.text}`}>
                    {col.label}
                  </h3>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-2 py-0.5 rounded-full shadow-2xs">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {columnTasks.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-slate-200/50 dark:border-slate-800 rounded-xl">
                      <p className="text-xs text-slate-400 dark:text-slate-500">No tasks in this segment</p>
                    </div>
                  ) : (
                    columnTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onUpdateTask={onUpdateTask}
                        onDeleteTask={onDeleteTask}
                        onDuplicateTask={onDuplicateTask}
                        onEditTaskClick={onEditTaskClick}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Structured list view */
        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4 md:p-6">
          <div className="space-y-4">
            {sortedTasks.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-sm font-bold text-slate-400 dark:text-slate-500">No matching tasks found</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Try resetting your filters or create a new task</p>
              </div>
            ) : (
              sortedTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onUpdateTask={onUpdateTask}
                  onDeleteTask={onDeleteTask}
                  onDuplicateTask={onDuplicateTask}
                  onEditTaskClick={onEditTaskClick}
                />
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
}
