import React, { useState } from 'react';
import { 
  Bell, 
  LogOut, 
  Moon, 
  Sun, 
  Languages, 
  User, 
  LayoutDashboard, 
  Kanban, 
  Calendar, 
  TrendingUp, 
  ShieldCheck, 
  HelpCircle,
  Menu,
  X
} from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  currentView: string;
  setCurrentView: (view: string) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  language: string;
  setLanguage: (lang: string) => void;
  notifications: Array<{ id: string; title: string; read: boolean; time: string }>;
  markNotificationsAsRead: () => void;
  onLogout: () => void;
}

export default function Navbar({
  user,
  currentView,
  setCurrentView,
  theme,
  setTheme,
  language,
  setLanguage,
  notifications,
  markNotificationsAsRead,
  onLogout
}: NavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, role: 'user' },
    { id: 'kanban', label: 'Kanban & List', icon: Kanban, role: 'user' },
    { id: 'calendar', label: 'Calendar', icon: Calendar, role: 'user' },
    { id: 'analytics', label: 'Analytics & AI', icon: TrendingUp, role: 'user' },
    { id: 'admin', label: 'Admin Panel', icon: ShieldCheck, role: 'admin' },
    { id: 'about', label: 'Help & FAQ', icon: HelpCircle, role: 'user' },
  ];

  const visibleNavItems = navItems.filter(item => {
    if (item.role === 'admin' && user.role !== 'admin') return false;
    return true;
  });

  const translations: Record<string, Record<string, string>> = {
    en: { profile: 'Profile', logout: 'Logout', notifications: 'Notifications', role: 'Role' },
    es: { profile: 'Perfil', logout: 'Cerrar Sesión', notifications: 'Notificaciones', role: 'Rol' },
    fr: { profile: 'Profil', logout: 'Déconnexion', notifications: 'Notifications', role: 'Rôle' }
  };

  const t = translations[language] || translations.en;

  return (
    <nav className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          {/* Logo and Main Nav Desktop */}
          <div className="flex items-center gap-8">
            <div className="flex items-center cursor-pointer" onClick={() => setCurrentView('dashboard')}>
              <span className="text-xl font-black bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-indigo-300">
                TaskTracker
              </span>
              <span className="ml-1 text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                V2.6
              </span>
            </div>

            <div className="hidden md:flex items-center space-x-1">
              {visibleNavItems.map(item => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                      isActive 
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400' 
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right utility triggers */}
          <div className="hidden md:flex items-center space-x-4">
            
            {/* Language Selector */}
            <div className="relative group">
              <button className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <Languages className="h-5 w-5" />
              </button>
              <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1 hidden group-hover:block z-50">
                <button onClick={() => setLanguage('en')} className={`w-full text-left px-4 py-2 text-xs font-semibold ${language === 'en' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-300'}`}>English</button>
                <button onClick={() => setLanguage('es')} className={`w-full text-left px-4 py-2 text-xs font-semibold ${language === 'es' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-300'}`}>Español</button>
                <button onClick={() => setLanguage('fr')} className={`w-full text-left px-4 py-2 text-xs font-semibold ${language === 'fr' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-300'}`}>Français</button>
              </div>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            {/* Notifications Menu */}
            <div className="relative">
              <button
                id="btn-notifications-toggle"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications) markNotificationsAsRead();
                }}
                className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 bg-rose-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div id="notifications-dropdown" className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl py-3 z-50">
                  <div className="px-4 pb-2 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{t.notifications}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">Auto-Alerting Active</span>
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-6">No notifications</p>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className="px-4 py-3 border-b border-slate-50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{n.title}</p>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">{n.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Summary */}
            <div className="flex items-center gap-3 border-l border-slate-200 dark:border-slate-800 pl-4">
              <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {user.displayName}
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full mt-0.5 ${user.role === 'admin' ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                  {user.role === 'admin' ? 'SYSTEM ADMIN' : 'USER'}
                </span>
              </div>
              <button
                id="btn-logout"
                onClick={onLogout}
                className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                title={t.logout}
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Mobile hamburger menu */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 rounded-xl"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-300 rounded-xl"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div id="mobile-nav-panel" className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-2">
          {visibleNavItems.map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive 
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400' 
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-900 dark:text-white">{user.displayName}</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{user.email}</span>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-1 text-xs font-semibold text-rose-600 bg-rose-50 dark:bg-rose-950/20 px-3 py-1.5 rounded-xl"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
