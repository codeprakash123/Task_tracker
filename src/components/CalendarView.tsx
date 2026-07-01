import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import { Task } from '../types';

interface CalendarViewProps {
  tasks: Task[];
  onOpenNewTaskModalWithDate: (dateString: string) => void;
  onEditTaskClick: (task: Task) => void;
}

export default function CalendarView({
  tasks,
  onOpenNewTaskModalWithDate,
  onEditTaskClick
}: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 6, 1)); // Initialize near July 2026 to match simulated logs

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Calculate days in month and starting day offset
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Previous month days to fill empty leading slots
  const prevMonthDays = new Date(year, month, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Generate calendar days
  const calendarCells = [];

  // 1. Prev month buffer days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const targetDate = new Date(year, month - 1, day);
    calendarCells.push({
      day,
      date: targetDate,
      isCurrentMonth: false,
      key: `prev-${day}`
    });
  }

  // 2. Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const targetDate = new Date(year, month, day);
    calendarCells.push({
      day,
      date: targetDate,
      isCurrentMonth: true,
      key: `curr-${day}`
    });
  }

  // 3. Next month buffer days to complete grid rows
  const remainingSlots = 42 - calendarCells.length;
  for (let day = 1; day <= remainingSlots; day++) {
    const targetDate = new Date(year, month + 1, day);
    calendarCells.push({
      day,
      date: targetDate,
      isCurrentMonth: false,
      key: `next-${day}`
    });
  }

  // Get tasks matching a specific date (ignoring times)
  const getTasksForDate = (date: Date) => {
    return tasks.filter(task => {
      if (!task.dueDate) return false;
      const tDate = new Date(task.dueDate);
      return tDate.getFullYear() === date.getFullYear() &&
             tDate.getMonth() === date.getMonth() &&
             tDate.getDate() === date.getDate();
    });
  };

  const priorityColors = {
    high: 'bg-rose-500',
    medium: 'bg-amber-500',
    low: 'bg-slate-400'
  };

  return (
    <div id="calendar-workspace" className="space-y-6">
      
      {/* Calendar Header with Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row gap-4 justify-between items-center">
        
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <CalendarIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
              {monthNames[month]} {year}
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Click any cell to schedule a task instantly</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToday}
            className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Today
          </button>
          
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 border border-slate-200/20 rounded-xl p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-white dark:hover:bg-slate-900 transition-all"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-white dark:hover:bg-slate-900 transition-all"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Grid structure */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        
        {/* Days of week labels */}
        <div className="grid grid-cols-7 bg-slate-50 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-850 py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Days cells */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/60">
          {calendarCells.map(cell => {
            const dateTasks = getTasksForDate(cell.date);
            const isToday = new Date().toDateString() === cell.date.toDateString();

            return (
              <div 
                key={cell.key}
                onClick={() => {
                  // Format as YYYY-MM-DD
                  const localString = cell.date.toISOString().substring(0, 10);
                  onOpenNewTaskModalWithDate(localString);
                }}
                className={`min-h-[110px] p-2 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 cursor-pointer transition-colors relative flex flex-col justify-between ${
                  cell.isCurrentMonth ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/30 dark:bg-slate-950/20 text-slate-300 dark:text-slate-700'
                }`}
              >
                {/* Date number */}
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    isToday 
                      ? 'bg-indigo-600 text-white font-black shadow-sm' 
                      : cell.isCurrentMonth 
                        ? 'text-slate-800 dark:text-slate-200' 
                        : 'text-slate-400 dark:text-slate-600'
                  }`}>
                    {cell.day}
                  </span>
                  
                  {dateTasks.length > 0 && (
                    <span className="text-[9px] font-extrabold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-1.5 py-0.2 rounded-md">
                      {dateTasks.length} task{dateTasks.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {/* Day's Tasks Previews */}
                <div className="flex-1 space-y-1 overflow-y-auto max-h-[70px] pr-0.5 mt-1">
                  {dateTasks.slice(0, 3).map(task => (
                    <div
                      key={task.id}
                      onClick={(e) => {
                        e.stopPropagation(); // Don't trigger cell click
                        onEditTaskClick(task);
                      }}
                      className={`group/item text-[10px] font-bold p-1 rounded-lg border flex items-center gap-1 transition-all ${
                        task.status === 'completed'
                          ? 'bg-slate-50 border-slate-100 text-slate-400 line-through dark:bg-slate-850 dark:border-slate-800'
                          : 'bg-indigo-50/50 border-indigo-100 dark:bg-indigo-950/20 dark:border-indigo-900/40 text-slate-700 dark:text-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${priorityColors[task.priority]}`} />
                      <span className="truncate flex-1 leading-tight">{task.title}</span>
                    </div>
                  ))}
                  {dateTasks.length > 3 && (
                    <p className="text-[9px] text-slate-400 font-semibold text-center mt-0.5">
                      + {dateTasks.length - 3} more...
                    </p>
                  )}
                </div>

              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
