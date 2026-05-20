import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { Button, Card, Toast } from './Reusables';
import { User, Globe, Moon, Bell, MapPin, Share2, Award, ClipboardList, GraduationCap, ChevronRight, ToggleLeft, ToggleRight, LogOut, Trash } from 'lucide-react';
import { CHENNAI_ZONES } from '../data/mockData';

export const ProfileSettings: React.FC = () => {
  const {
    language,
    setLanguage,
    isDarkMode,
    setIsDarkMode,
    currentUser,
    setCurrentUser,
    setCurrentView,
    applications,
    addNotification
  } = useApp();

  const t = translations[language];

  // Selected sub-menu: 'profile-view' | 'settings-view'
  const [activeSubSection, setActiveSubSection] = useState<'profile' | 'settings'>('profile');

  // Copy success indicator
  const [toastMsg, setToastMsg] = useState('');

  // Notification toggles inside settings
  const [notifPreferences, setNotifPreferences] = useState({
    matchingJobs: true,
    statusUpdates: true,
    urgentAlerts: true,
    weeklyDigest: false
  });

  const handleCopyReferral = () => {
    const inviteLink = `https://quickgig.today/join?ref=${currentUser?.name?.slice(0,4) || 'GIGS'}50`;
    navigator.clipboard.writeText(inviteLink);
    setToastMsg(t.copied);
    addNotification('Friend Referral 🎁', 'Copied personal ₹50 referral code to clipboard.', 'digest');
  };

  const handleToggleLanguage = () => {
    const nextLang = language === 'en' ? 'ta' : 'en';
    setLanguage(nextLang);
    addNotification('Bilingual Language Switch 🌐', `Locale successfully updated in session database state.`, 'digest');
  };

  const handleResetProfile = () => {
    setToastMsg('Account credentials flushed. Restarting onboarding.');
    addNotification('Account Reset 🔄', 'User requested full application profile state deletion.', 'digest');
    setTimeout(() => {
      localStorage.clear();
      window.location.reload();
    }, 1200);
  };

  const completedCount = applications.filter(a => a.status === 'hired').length;

  return (
    <div className="space-y-5 px-1 text-left min-h-[44px]" id="profile-settings-hub">
      {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg('')} />}

      {/* DOUBLE SWITCH MENU SUBTABS */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
        <button
          onClick={() => setActiveSubSection('profile')}
          className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer text-center flex justify-center items-center gap-1 ${activeSubSection === 'profile' ? 'bg-white dark:bg-slate-900 text-teal-600 shadow-sm' : 'text-slate-505'}`}
        >
          <User className="w-3.5 h-3.5" />
          <span>My Profile Card</span>
        </button>

        <button
          onClick={() => setActiveSubSection('settings')}
          className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer text-center flex justify-center items-center gap-1 ${activeSubSection === 'settings' ? 'bg-white dark:bg-slate-900 text-teal-600 shadow-sm' : 'text-slate-505'}`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>App Settings</span>
        </button>
      </div>

      {/* ==================== SUB-VIEW 1: SEEKER PROFILE CARD ==================== */}
      {activeSubSection === 'profile' && (
        <div className="space-y-5 animate-fadeIn" id="profile-card-panel">
          {/* Main Photo Name card header */}
          <Card className="p-6 relative overflow-hidden bg-slate-50 dark:bg-slate-900 border-l-4 border-l-teal-600">
            <div className="flex gap-4 items-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-950/40 text-3xl flex items-center justify-center font-bold">
                🧑‍💻
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-1.5">
                  <span>{currentUser?.name || 'Jagan Nathan'}</span>
                  {currentUser?.isStudent && (
                    <span className="bg-teal-100 text-teal-800 text-[9px] font-black px-2 py-0.5 rounded-full select-none" title="Verified College Student">
                      STUDENT
                    </span>
                  )}
                </h3>
                <span className="text-xs text-slate-400 block font-semibold">+91 {currentUser?.phone || '98765 43210'}</span>
                
                {/* Trust Stars rating standard */}
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 font-extrabold text-[10px] px-2 py-0.5 rounded-lg flex items-center gap-0.5">
                    ★ {currentUser?.trustScore || '4.8'}
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Auto worker score (Verified)</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Student details if checker enabled */}
          {currentUser?.isStudent && currentUser.collegeName && (
            <Card className="flex items-start gap-3 bg-teal-50/40 dark:bg-slate-800/20">
              <Award className="w-5 h-5 text-teal-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs">
                <h5 className="font-extrabold text-slate-850 dark:text-slate-200">{t.studentStatus}</h5>
                <p className="text-slate-500 mt-0.5 font-semibold">Campus: {currentUser.collegeName}</p>
                <span className="text-[10px] text-teal-600 font-bold block mt-1">✓ Exclusive evening and t-shirt print gigs matching enabled</span>
              </div>
            </Card>
          )}

          {/* Availability shift checkbox grid representation */}
          <div className="space-y-3">
            <span className="text-xs font-black text-slate-400 block uppercase tracking-wider">
              Work shifts availability
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: 'Morning Gigs (6AM-12PM)', status: currentUser?.availability?.morning ?? true },
                { label: 'Evening Gigs (12PM-6PM)', status: currentUser?.availability?.evening ?? true },
                { label: 'Night Gigs (6PM-12AM)', status: currentUser?.availability?.night ?? false },
                { label: 'Weekend Gigs Only', status: currentUser?.availability?.weekend ?? false }
              ].map((shift, idx) => (
                <div
                  key={idx}
                  className={`p-3 border rounded-xl font-semibold flex justify-between items-center ${shift.status ? 'bg-teal-50/20 border-teal-200 text-teal-850 dark:text-teal-300' : 'bg-transparent border-slate-100 dark:border-slate-800 text-slate-400 line-through'}`}
                >
                  <span>{shift.label}</span>
                  <span className="text-[10px]">{shift.status ? '🟢 Active' : '🔴 Off'}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Skills checklist tags */}
          {currentUser?.skills && currentUser.skills.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-black text-slate-400 block uppercase tracking-wider">
                Current skills certification
              </span>
              <div className="flex flex-wrap gap-1.5">
                {currentUser.skills.map((skillItem, i) => (
                  <span key={i} className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-3 py-1 text-xs rounded-xl font-semibold">
                    ⭐ {skillItem}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Financial summary referral ₹50 rewards */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-teal-600 to-indigo-600 text-white shadow-md relative overflow-hidden select-none space-y-3">
            {/* Design circle */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full" />
            
            <div className="space-y-1 text-left">
              <span className="bg-white/20 text-white font-extrabold text-[9px] px-2.5 py-0.5 rounded-full uppercase">
                REFERRAL BONUSES
              </span>
              <h4 className="text-base md:text-lg font-black">{t.referFriend}</h4>
              <p className="text-xs text-white/90 leading-normal max-w-[280px]">
                {t.referDesc} Get bonus pay credited instantly when they complete their first daily wage wedding or logistics shift.
              </p>
            </div>

            <Button
              variant="secondary"
              onClick={handleCopyReferral}
              className="w-full text-xs min-h-[40px] text-teal-800 bg-white hover:bg-slate-50 flex items-center justify-center gap-1.5 font-bold"
            >
              <Share2 className="w-4 h-4 text-teal-700" />
              <span>{t.copyLinkButton}</span>
            </Button>
          </div>
        </div>
      )}

      {/* ==================== SUB-VIEW 2: GLOBAL PREFERENCE SETTINGS ==================== */}
      {activeSubSection === 'settings' && (
        <div className="space-y-5 animate-fadeIn" id="app-settings-panel">
          <div className="space-y-3">
            <span className="text-xs font-black text-slate-400 block uppercase tracking-wider">
              Language & Theme preferences
            </span>

            {/* Language toggle trigger row */}
            <div
              onClick={handleToggleLanguage}
              className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex justify-between items-center cursor-pointer transition-colors active:bg-slate-50"
            >
              <div className="flex gap-3 items-center">
                <Globe className="w-5 h-5 text-teal-600" />
                <span className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-100">Bilingual translation toggle</span>
              </div>
              <span className="text-xs font-black text-teal-600 bg-teal-50 px-3 py-1 rounded-full uppercase">
                {language === 'en' ? 'தமிழ்' : 'English'}
              </span>
            </div>

            {/* Dark Mode toggle trigger row */}
            <div
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex justify-between items-center cursor-pointer transition-colors active:bg-slate-50"
            >
              <div className="flex gap-3 items-center">
                <Moon className="w-5 h-5 text-indigo-600" />
                <span className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-100">{t.darkModeToggle}</span>
              </div>
              
              {isDarkMode ? (
                <ToggleRight className="w-10 h-10 text-teal-600" />
              ) : (
                <ToggleLeft className="w-10 h-10 text-slate-300" />
              )}
            </div>
          </div>

          {/* Dynamic alerts push selections */}
          <div className="space-y-3">
            <span className="text-xs font-black text-slate-400 block uppercase tracking-wider">
              Configure alert subscriptions
            </span>

            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-105 dark:border-slate-800 rounded-2xl space-y-4">
              {[
                { key: 'matchingJobs', lbl: 'New matching jobs in Chennai ward' },
                { key: 'statusUpdates', lbl: 'Active application shortlists updates' },
                { key: 'urgentAlerts', lbl: 'Urgent gigs within 1.5km range' },
                { key: 'weeklyDigest', lbl: 'Daily summarized wage catalogs digest' }
              ].map(pref => (
                <label key={pref.key} className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{pref.lbl}</span>
                  <input
                    type="checkbox"
                    checked={(notifPreferences as any)[pref.key]}
                    onChange={(e) => setNotifPreferences({ ...notifPreferences, [pref.key]: e.target.checked })}
                    className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Hard safety reset actions */}
          <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-450 block uppercase tracking-wider">
              Manage local accounts
            </span>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setToastMsg('User signed out. Redirection pending.');
                  addNotification('Signed Out 🚪', 'User requested profile disconnect logout.', 'digest');
                  setTimeout(() => {
                    localStorage.removeItem('quickgig_user');
                    window.location.reload();
                  }, 1205);
                }}
                className="flex-1 min-h-[44px] text-slate-700 hover:text-rose-500 hover:border-rose-400"
              >
                <LogOut className="w-4 h-4 mr-1.5" />
                <span>Log Out</span>
              </Button>

              <Button
                variant="danger"
                onClick={handleResetProfile}
                className="flex-1 min-h-[44px]"
              >
                <Trash className="w-4 h-4 mr-1.5" />
                <span>Delete Account</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
