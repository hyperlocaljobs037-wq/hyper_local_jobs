import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Onboarding } from './components/Onboarding';
import { JobDiscovery } from './components/JobDiscovery';
import { SeekerDashboard } from './components/SeekerDashboard';
import { EmployerSide } from './components/EmployerSide';
import { AdminDashboard } from './components/AdminDashboard';
import { ProfileSettings } from './components/ProfileSettings';
import { Search, ClipboardList, Heart, User, ShieldCheck, Briefcase } from 'lucide-react';

function AppContent() {
  const {
    currentUser,
    currentView,
    setCurrentView,
    isDarkMode
  } = useApp();

  // 1. Force onboarding flow if no user profiles exist yet
  if (!currentUser) {
    return (
      <main className={`min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 flex items-center justify-center p-0 ${isDarkMode ? 'dark' : ''}`}>
        <div className="w-full max-w-md bg-white dark:bg-slate-930 min-h-screen md:min-h-[85vh] md:rounded-3xl md:shadow-2xl overflow-hidden relative border border-slate-100 dark:border-slate-800">
          <Onboarding />
        </div>
      </main>
    );
  }

  // 2. Render core active page view inside responsive device frame mock sizing container
  return (
    <main className={`min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 py-0 md:py-10 flex flex-col items-center justify-start ${isDarkMode ? 'dark' : ''}`}>
      {/* Sizing frame container mockup on desktop, fluid on mobile */}
      <div 
        className="w-full max-w-md bg-white dark:bg-slate-900 min-h-screen md:min-h-[880px] md:rounded-3xl md:shadow-2xl overflow-hidden flex flex-col justify-between border border-slate-100 dark:border-slate-800 relative"
        id="app-device-wrapper"
      >
        {/* UPPER NAVIGATION BYPASS RAIL for premium admin audits & quick switches */}
        <div className="bg-slate-50 dark:bg-slate-850 px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs select-none">
          <div className="flex gap-2">
            <span className="font-bold text-slate-500 uppercase">Profile Role:</span>
            <span className="font-extrabold text-teal-600 bg-teal-50 dark:bg-teal-950/40 px-2 py-0.5 rounded uppercase font-mono">
              {currentUser.role}
            </span>
          </div>

          <div className="flex gap-1.5 font-bold">
            {/* Quick role change trigger toggles */}
            <button
              onClick={() => setCurrentView(currentUser.role === 'seeker' ? 'home' : 'employer')}
              className="text-[10px] text-teal-600 dark:text-teal-400 hover:underline px-1.5 py-0.5 bg-white dark:bg-slate-900 rounded border border-slate-100 dark:border-slate-800 cursor-pointer"
            >
              💼 Portal
            </button>
            <button
              onClick={() => setCurrentView('admin')}
              className="text-[10px] text-purple-600 dark:text-purple-400 hover:underline px-1.5 py-0.5 bg-white dark:bg-slate-900 rounded border border-slate-100 dark:border-slate-800 cursor-pointer"
              title="Enter Control Tower"
            >
              🖥️ Admin Mode
            </button>
          </div>
        </div>

        {/* ACTIVE CONTENT VIEW CONTAINER FRAMEWORK */}
        <div className="flex-1 overflow-y-auto px-4 py-3 pb-24" id="main-view-outlet">
          {currentView === 'home' && <JobDiscovery />}
          {currentView === 'applications' && <SeekerDashboard />}
          {currentView === 'employer' && <EmployerSide />}
          {currentView === 'admin' && <AdminDashboard />}
          {currentView === 'profile' && <ProfileSettings />}
          {currentView === 'settings' && <ProfileSettings />}
        </div>

        {/* BOTTOM FLOATING TAB NAVIGATION BAR */}
        <nav 
          className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800/80 px-4 py-3.5 flex justify-around items-center z-40 select-none shadow-[0_-4px_12px_rgba(0,0,0,0.02)]"
          id="tab-navigation-bar"
        >
          {/* Seeker Navigation Choices */}
          {currentUser.role === 'seeker' ? (
            <>
              {/* Home navigation anchor */}
              <button
                onClick={() => setCurrentView('home')}
                className={`flex flex-col items-center gap-1.5 cursor-pointer relative ${currentView === 'home' ? 'text-teal-600 font-extrabold scale-110' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <Search className="w-5 h-5" />
                <span className="text-[10px] uppercase font-bold tracking-tight">Browse</span>
              </button>

              {/* My Application statuses folder */}
              <button
                onClick={() => setCurrentView('applications')}
                className={`flex flex-col items-center gap-1.5 cursor-pointer relative ${currentView === 'applications' ? 'text-teal-600 font-extrabold scale-110' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <ClipboardList className="w-5 h-5" />
                <span className="text-[10px] uppercase font-bold tracking-tight">Applied</span>
              </button>

              {/* Profiles preferences sheet settings */}
              <button
                onClick={() => setCurrentView('profile')}
                className={`flex flex-col items-center gap-1.5 cursor-pointer relative ${['profile', 'settings'].includes(currentView) ? 'text-teal-600 font-extrabold scale-110' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <User className="w-5 h-5" />
                <span className="text-[10px] uppercase font-bold tracking-tight">Profile</span>
              </button>
            </>
          ) : (
            // Employer Navigation Options
            <>
              {/* Active Jobs dashboard review listings */}
              <button
                onClick={() => setCurrentView('employer')}
                className={`flex flex-col items-center gap-1 cursor-pointer ${currentView === 'employer' ? 'text-teal-600 font-extrabold scale-115' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <Briefcase className="w-5 h-5" />
                <span className="text-[10px] uppercase font-bold tracking-tight">Manage Gigs</span>
              </button>

              {/* Profile configurations settings */}
              <button
                onClick={() => setCurrentView('profile')}
                className={`flex flex-col items-center gap-1 cursor-pointer ${['profile', 'settings'].includes(currentView) ? 'text-teal-600 font-extrabold scale-115' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <User className="w-5 h-5" />
                <span className="text-[10px] uppercase font-bold tracking-tight">Pref Settings</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
