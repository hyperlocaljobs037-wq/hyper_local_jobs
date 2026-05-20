import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { Button, Card, JobCard, BottomSheet, SkeletonCard, EmptyState } from './Reusables';
import { Search, MapPin, Bell, SlidersHorizontal, ArrowLeft, Send, Sparkles, CheckSquare, Star, MessageSquare, RefreshCw } from 'lucide-react';
import { CHENNAI_ZONES, JOB_CATEGORIES } from '../data/mockData';
import { Job, JobCategory } from '../types';

export const JobDiscovery: React.FC = () => {
  const {
    language,
    jobs,
    applyForJob,
    notifications,
    setNotifications,
    currentUser,
    setCurrentView,
    addNotification
  } = useApp();

  const t = translations[language];

  // Search input state
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  // Filter panel state
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterArea, setFilterArea] = useState<string[]>([]);
  const [filterDistance, setFilterDistance] = useState<number>(15);
  const [filterMinPay, setFilterMinPay] = useState<number>(300);
  const [filterPayType, setFilterPayType] = useState<string>('all');
  const [filterShift, setFilterShift] = useState<string[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [urgentOnly, setUrgentOnly] = useState<boolean>(false);

  // Active Job selection state for Details screen
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  
  // Application Flow wizard state
  const [applyStep, setApplyStep] = useState<number>(0); // 0: closed, 1: Confirm profile, 2: Add note, 3: Success
  const [candidateNote, setCandidateNote] = useState('');
  const [selectedShift, setSelectedShift] = useState('Morning Shift');

  // Interactive pull-to-refresh state
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showNotificationList, setShowNotificationList] = useState(false);

  // Confetti particles for Step 4
  const [confettiActive, setConfettiActive] = useState(false);

  // 300ms Debounce searching input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handlePullRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      addNotification('Updated ⚡', 'Pulled fresh jobs from Chennai district.', 'status');
    }, 1200);
  };

  // Filter calculations
  const filteredJobs = jobs.filter(job => {
    // 1. Text Searching
    if (debouncedSearch) {
      const text = `${job.title} ${job.companyName} ${job.description} ${job.area}`.toLowerCase();
      if (!text.includes(debouncedSearch.toLowerCase())) return false;
    }

    // 2. Areas Filter (if selected any)
    if (filterArea.length > 0 && !filterArea.includes(job.area)) return false;

    // 3. Distance range limit
    if (job.distance > filterDistance) return false;

    // 4. Pay rate floor
    if (job.payAmount < filterMinPay) return false;

    // 5. Pay cycle type
    if (filterPayType !== 'all' && job.payType !== filterPayType) return false;

    // 6. Shift type filter
    if (filterShift.length > 0 && !filterShift.includes(job.shiftType)) return false;

    // 7. Category chip filters
    if (filterCategory !== 'all' && job.category !== filterCategory) return false;

    // 8. Verified badge filter
    if (verifiedOnly && !job.isEmployerVerified) return false;

    // 9. Job urgency flag filter
    if (urgentOnly && !job.urgency) return false;

    return true;
  });

  // Hot/Urgent jobs (Posted within past 3 hours)
  const urgentJobs = jobs.filter(j => j.urgency);

  // Sorting results
  const nearYouJobs = [...filteredJobs].sort((a, b) => a.distance - b.distance);
  const bestPayJobs = [...filteredJobs].sort((a, b) => b.payAmount - a.payAmount);

  // Application flow confirm trigger
  const handleOpenApply = (job: Job) => {
    setSelectedJob(job);
    setApplyStep(1); // Go to step 1
    // Fill default values
    setCandidateNote('');
    setSelectedShift(
      job.shiftType === 'morning' ? t.morningJob :
      job.shiftType === 'evening' ? t.eveningJob :
      job.shiftType === 'night' ? t.nightJob : t.weekendJob
    );
  };

  const handleProceedApply = () => {
    if (applyStep === 1) {
      setApplyStep(2); // Go to step 2 (options)
    } else if (applyStep === 2) {
      // Execute the save to context application
      if (selectedJob) {
        applyForJob(selectedJob.id, candidateNote, selectedShift);
        setApplyStep(3); // Go to Step 4 (Success with confetti!)
        
        // Trigger local confetti particles
        setConfettiActive(true);
        setTimeout(() => setConfettiActive(false), 5000);
      }
    }
  };

  const handleAreaCheckbox = (area: string) => {
    setFilterArea(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };

  const handleShiftCheckbox = (shift: string) => {
    setFilterShift(prev =>
      prev.includes(shift) ? prev.filter(s => s !== shift) : [...prev, shift]
    );
  };

  const handleResetFilters = () => {
    setFilterArea([]);
    setFilterDistance(15);
    setFilterMinPay(300);
    setFilterPayType('all');
    setFilterShift([]);
    setFilterCategory('all');
    setVerifiedOnly(false);
    setUrgentOnly(false);
  };

  const handleNotificationMarkAllRead = () => {
    // Unread count tracking
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addNotification('Read 🔔', 'All announcements cleared.', 'status');
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex flex-col gap-5 px-1 pb-10" id="discovery-engine">
      {/* Dynamic Confetti Particle Animation (Pure CSS styled elements) */}
      {confettiActive && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden flex flex-wrap justify-between">
          {Array.from({ length: 40 }).map((_, i) => {
            const colors = ['#0d9488', '#22c55e', '#eab308', '#ec4899', '#3b82f6'];
            const clr = colors[i % colors.length];
            const size = Math.floor(Math.random() * 8) + 6;
            const left = Math.floor(Math.random() * 100);
            const delay = Math.random() * 3;
            const duration = Math.random() * 2 + 2;
            return (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  backgroundColor: clr,
                  left: `${left}%`,
                  top: `-20px`,
                  opacity: 0.8,
                  animation: `fall ${duration}s linear ${delay}s infinite`,
                }}
              />
            );
          })}
          <style>{`
            @keyframes fall {
              0% { transform: translateY(0px) rotate(0deg); opacity: 0.9; }
              100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
            }
          `}</style>
        </div>
      )}

      {/* STICKY HEADER */}
      <div className="sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md pb-3 pt-1 z-40 border-b border-slate-100 dark:border-slate-800 flex flex-col gap-3">
        <div className="flex justify-between items-center px-1">
          {/* Brand Logo & Area Location */}
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-slate-800 dark:text-slate-100 select-none">
              QuickGig <span className="text-teal-600 dark:text-teal-400">⚡</span>
            </span>
            <span className="inline-flex items-center text-[11px] font-extrabold text-teal-700 bg-teal-50 dark:bg-teal-950/40 px-2.5 py-1 rounded-full cursor-pointer hover:bg-teal-100/50">
              <MapPin className="w-3 h-3 text-teal-600 mr-1" />
              {currentUser?.preferredArea || 'Purasaiwakkam, Chennai'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Quick language toggle */}
            <button
              onClick={() => setCurrentView('settings')}
              className="text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3 py-1.5 rounded-xl font-bold text-slate-700 dark:text-slate-300 transition-colors"
            >
              {language === 'en' ? 'தமிழ்' : 'English'}
            </button>

            {/* Notification bell */}
            <button
              onClick={() => setShowNotificationList(!showNotificationList)}
              className="p-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl relative transition-all active:scale-95 cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold font-mono">
                  {unreadNotifCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Dynamic Notification drop feed panel */}
        {showNotificationList && (
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-850 p-4 rounded-2xl shadow-xl animate-fadeIn max-h-[350px] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800 mb-2">
              <h4 className="font-extrabold text-xs text-slate-700 dark:text-slate-200 text-left">
                {t.notificationTitle}
              </h4>
              <button
                onClick={handleNotificationMarkAllRead}
                className="text-[10px] text-teal-600 dark:text-teal-400 font-bold hover:underline"
              >
                Mark as read
              </button>
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-center text-slate-400 py-4">{t.emptyNotifications}</p>
            ) : (
              <div className="space-y-2">
                {notifications.map(notif => (
                  <div
                    key={notif.id}
                    className={`p-2.5 rounded-xl text-left text-xs transition-colors ${notif.read ? 'bg-transparent text-slate-500' : 'bg-teal-50/40 dark:bg-teal-950/10 border-l-2 border-teal-500 text-slate-800 dark:text-slate-100'}`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold">{notif.title}</span>
                      <span className="text-[9px] text-slate-400">{notif.timestamp}</span>
                    </div>
                    <p className="text-[11px] leading-tight mt-0.5">{notif.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SEARCH AND FILTERS */}
        <div className="flex gap-2 px-1">
          <div className="flex-1 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 text-xs md:text-sm font-semibold outline-none bg-transparent text-slate-800 dark:text-slate-100 border-none p-0 focus:ring-0"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center gap-1.5 min-h-[40px] rounded-xl px-3 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
          >
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-bold">{t.filterBtn}</span>
          </Button>
        </div>
      </div>

      {/* PULL TO REFRESH INDICATION */}
      <div className="flex justify-center -my-3">
        <button
          onClick={handlePullRefresh}
          disabled={isRefreshing}
          className="text-[11px] text-teal-600 dark:text-teal-400 font-bold flex items-center gap-1 hover:underline p-1 cursor-pointer bg-teal-50/30 dark:bg-slate-900 px-3 py-1 rounded-full"
        >
          <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          {isRefreshing ? 'Refreshing Chennai Job Market...' : 'Pull to Refresh'}
        </button>
      </div>

      {/* MAIN DISCOVERY LISTS */}
      {isRefreshing ? (
        <div className="grid grid-cols-1 gap-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          title="No Gigs Found"
          desc="We couldn't find matching work in Chennai right now. Reset your active filters or try a different search word!"
          ctaText="Reset All Filters"
          onCtaClick={handleResetFilters}
        />
      ) : (
        <div className="space-y-6">
          {/* DYNAMIC WELCOME BANNER FOR SEEKER */}
          <div className="text-left bg-gradient-to-r from-teal-600 to-indigo-600 dark:from-teal-700 dark:to-indigo-800 p-5 rounded-3xl text-white shadow-lg space-y-2 relative overflow-hidden select-none">
            {/* Visual styling circles in background */}
            <div className="absolute -top-10 -right-10 w-28 h-28 bg-white/10 rounded-full" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full" />
            
            <h3 className="text-lg md:text-xl font-black">
              {t.greeting.replace('{name}', currentUser?.name || 'Jagan')}
            </h3>
            <p className="text-xs text-white/90 leading-normal max-w-[280px]">
              Find quick cash evening shifts or daily wage logistics work. Apply and contact managers instantly!
            </p>
          </div>

          {/* HORIZONTAL SCROLL - TODAY'S URGENT */}
          {urgentJobs.length > 0 && (
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-1.5 px-1">
                <span className="text-lg font-black text-slate-800 dark:text-slate-100">
                  {t.urgentJobs.split(' ')[0]} {t.urgentJobs.split(' ')[1]}
                </span>
                <span className="font-extrabold text-[10px] text-white bg-rose-600 px-2 py-0.5 rounded-full animate-pulse">
                  FAST PROCESS
                </span>
              </div>
              
              <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin">
                {urgentJobs.map(job => (
                  <div key={job.id} className="min-w-[280px] max-w-[320px] snap-center select-none" id={`urgent-card-${job.id}`}>
                    <JobCard
                      job={job}
                      onSelect={(j) => setSelectedJob(j)}
                      onApplyClick={(e) => {
                        e.stopPropagation();
                        handleOpenApply(job);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HORIZONTAL CATEGORY GRID */}
          <div className="space-y-3 text-left">
            <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 px-1">
              {t.categoriesTitle}
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {JOB_CATEGORIES.map(cat => {
                const isSelected = filterCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setFilterCategory(isSelected ? 'all' : cat.id)}
                    className={`flex flex-col items-center p-3 rounded-2xl border transition-all duration-300 cursor-pointer active:scale-95 ${isSelected ? 'border-teal-500 bg-teal-50 text-teal-800 dark:bg-teal-950/20 dark:text-teal-300' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:bg-slate-900 text-slate-700 dark:text-slate-300'}`}
                  >
                    <span className="text-2xl mb-1">{cat.emoji}</span>
                    <span className="text-[10px] font-bold tracking-tight text-center line-clamp-1 w-full uppercase">
                      {language === 'en' ? cat.labelEn : cat.labelTa}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DYNAMIC TWO LIST TABS SORTING: NEAR YOU OR BEST PAY */}
          <div className="space-y-4">
            {/* Section: Near You Sorted */}
            <div className="space-y-3 text-left">
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 px-1">
                {t.nearYouJobs}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {nearYouJobs.slice(0, 4).map(job => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSelect={(j) => setSelectedJob(j)}
                    onApplyClick={(e, j) => handleOpenApply(j)}
                  />
                ))}
              </div>
            </div>

            {/* Section: Best Daily Rates sorted */}
            <div className="space-y-3 text-left">
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 px-1">
                {t.bestPayToday}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bestPayJobs.slice(0, 4).map(job => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSelect={(j) => setSelectedJob(j)}
                    onApplyClick={(e, j) => handleOpenApply(j)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FILTER BOTTOM SHEET */}
      <BottomSheet
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        title={t.filterTitle}
      >
        <div className="space-y-5 text-left pb-6" id="filters-container">
          {/* Areas Multiselect */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase text-slate-400 block">
              Filter Chennai Zones
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1 border border-slate-100 dark:border-slate-800 rounded-xl">
              {CHENNAI_ZONES.map(zone => {
                const isChecked = filterArea.includes(zone);
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => handleAreaCheckbox(zone)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${isChecked ? 'bg-teal-50 border-teal-300 text-teal-800 dark:bg-teal-950/20' : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shift Selection */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase text-slate-400 block">
              Shift Selectors
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'morning', label: 'Morning Only' },
                { id: 'evening', label: 'Evening Only' },
                { id: 'night', label: 'Night Shift' },
                { id: 'weekend', label: 'Weekends only' }
              ].map(sh => (
                <label key={sh.id} className="flex items-center gap-2 p-2.5 border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterShift.includes(sh.id)}
                    onChange={() => handleShiftCheckbox(sh.id)}
                    className="rounded border-slate-350 text-teal-600 focus:ring-teal-500 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{sh.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Travel slider */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-500 uppercase">{t.distanceLabel}</span>
              <span className="text-teal-600 dark:text-teal-400 font-extrabold">{filterDistance} km</span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              value={filterDistance}
              onChange={(e) => setFilterDistance(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
          </div>

          {/* Pay Amount floor */}
          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-500 uppercase">{t.payRangeLabel}</span>
              <span className="text-teal-600 dark:text-teal-400 font-extrabold">Min ₹{filterMinPay}</span>
            </div>
            <input
              type="range"
              min={100}
              max={2000}
              step={50}
              value={filterMinPay}
              onChange={(e) => setFilterMinPay(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
          </div>

          {/* Pay Cycle Toggle */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase text-slate-400 block">
              {t.payTypeLabel}
            </label>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {['all', 'daily', 'weekly', 'monthly'].map(cycle => (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setFilterPayType(cycle)}
                  className={`py-1.5 text-xs font-bold rounded-lg uppercase cursor-pointer transition-colors ${filterPayType === cycle ? 'bg-white dark:bg-slate-900 shadow text-teal-600' : 'text-slate-500'}`}
                >
                  {cycle === 'all' ? 'All' : cycle === 'daily' ? 'Daily' : cycle === 'weekly' ? 'Weekly' : 'Mlty'}
                </button>
              ))}
            </div>
          </div>

          {/* Yes/No Check Toggles */}
          <div className="space-y-3 pt-2">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-350">{t.verifiedOnly}</span>
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-350">{t.urgentOnly}</span>
              <input
                type="checkbox"
                checked={urgentOnly}
                onChange={(e) => setUrgentOnly(e.target.checked)}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Filter Footer Buttons */}
          <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              size="md"
              onClick={handleResetFilters}
              className="flex-1 min-h-[44px]"
            >
              {t.resetFilters}
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsFilterOpen(false)}
              className="flex-[2] min-h-[44px]"
            >
              {t.applyFilters.replace('{count}', String(filteredJobs.length))}
            </Button>
          </div>
        </div>
      </BottomSheet>

      {/* JOB DETAIL OVERLAY BOTTOM SHEET MODAL */}
      <BottomSheet
        isOpen={selectedJob !== null && applyStep === 0}
        onClose={() => setSelectedJob(null)}
        title={selectedJob?.title || ''}
      >
        {selectedJob && (
          <div className="space-y-5 text-left pb-6" id="job-detail-sheet">
            {/* Header: Company and pay info */}
            <div className="flex justify-between items-start bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-widest">{selectedJob.companyName}</h4>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-xs text-slate-500 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md font-semibold">
                    {selectedJob.area}
                  </span>
                  {selectedJob.isEmployerVerified && (
                    <span className="text-[10px] text-white bg-teal-600 px-2 py-0.5 rounded-full font-bold uppercase flex items-center gap-0.5 scale-95 origin-left">
                      ✓ Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs uppercase font-extrabold text-slate-400 block tracking-wide">
                  {t.payoutType}
                </span>
                <span className="text-lg font-black text-slate-800 dark:text-slate-100">
                  ₹{selectedJob.payAmount}
                </span>
              </div>
            </div>

            {/* Same day payout verified status badge */}
            {selectedJob.payOnSameDay && (
              <div className="bg-emerald-50 dark:bg-slate-800/40 p-3 rounded-xl border border-emerald-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-400">
                <span>{t.paySameDayBadge}</span>
                <span>⚡ Verified</span>
              </div>
            )}

            {/* Description list */}
            <div className="space-y-1.5">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.aboutJob}
              </h5>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedJob.description}
              </p>
            </div>

            {/* Requirements Checklist */}
            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.requirements}
              </h5>
              <div className="space-y-1">
                {selectedJob.requirements.map((req, index) => (
                  <div key={index} className="flex gap-2 items-center text-xs font-medium text-slate-700 dark:text-slate-300">
                    <CheckSquare className="w-4 h-4 text-teal-600" />
                    <span>{req}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* What to wear */}
            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.whatToBring}
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {selectedJob.whatToBring.map((wear, idx) => (
                  <span key={idx} className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs px-2.5 py-1 rounded-lg">
                    👕 {wear}
                  </span>
                ))}
              </div>
            </div>

            {/* Employer details with stars review ratings count */}
            <div className="bg-slate-50/50 dark:bg-slate-800/20 p-4 border border-slate-100 dark:border-slate-800 rounded-2xl">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                {t.employerProfile}
              </h5>
              <div className="flex justify-between items-center text-xs">
                <div>
                  <span className="font-extrabold text-slate-800 dark:text-slate-200 block">
                    {selectedJob.employerName}
                  </span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="flex items-center gap-0.5 text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-500" />
                      <span>{selectedJob.employerRating}</span>
                    </div>
                    <span className="text-slate-400 font-medium">
                      {t.ratingsText.replace('{count}', String(selectedJob.ratingsCount))}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Category</span>
                  <span className="font-extrabold uppercase text-slate-600 dark:text-slate-300">
                    {selectedJob.category}
                  </span>
                </div>
              </div>
            </div>

            {/* MOCK MAP DIRECTION COMPONENT */}
            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-slate-100/80 dark:bg-slate-800 h-28 flex items-center justify-center relative">
                {/* Simulated map background lines */}
                <div className="absolute inset-0 opacity-10">
                  <div className="w-full h-px bg-slate-900 border-dashed absolute top-1/2" />
                  <div className="h-full w-px bg-slate-900 border-dashed absolute left-1/3" />
                  <div className="h-full w-px bg-slate-900 border-dashed absolute left-2/3" />
                </div>
                {/* Marker and route indicator */}
                <div className="flex flex-col items-center gap-1 text-teal-600 z-10 animate-bounce">
                  <MapPin className="w-8 h-8 fill-teal-100 dark:fill-teal-950" />
                  <span className="bg-slate-900 text-white font-bold text-[9px] px-2 py-0.5 rounded-full">
                    {selectedJob.area} ({selectedJob.distance} km away)
                  </span>
                </div>
              </div>
              <div className="p-2.5 bg-slate-50 dark:bg-slate-900 text-left text-[11px] text-slate-400">
                📍 Map coordinates locked near local street markets. Distance calculated from your profile ward.
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="md"
                onClick={() => setSelectedJob(null)}
                className="flex-1 min-h-[44px]"
              >
                Close
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => handleProceedApply()}
                className="flex-[2] min-h-[44px]"
              >
                {t.applyNow}
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>

      {/* QUICK APPLY STEP MODAL WIZARD */}
      <BottomSheet
        isOpen={selectedJob !== null && applyStep > 0}
        onClose={() => {
          setSelectedJob(null);
          setApplyStep(0);
        }}
        title={`Apply to ${selectedJob?.companyName}`}
      >
        {selectedJob && (
          <div className="space-y-5 text-left pb-6" id="apply-wizard">
            {/* PROGRESS DOTS indicator */}
            <div className="flex justify-between items-center text-xs">
              <span className="font-extrabold text-slate-400 uppercase">
                Step {applyStep} of 3
              </span>
              <div className="flex gap-1">
                {[1, 2, 3].map(step => (
                  <div
                    key={step}
                    className={`w-4 h-1.5 rounded-full ${applyStep >= step ? 'bg-teal-600' : 'bg-slate-200'}`}
                  />
                ))}
              </div>
            </div>

            {/* STEP 1: CONFIRM CONTACT INFO */}
            {applyStep === 1 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="bg-teal-50/50 dark:bg-slate-800/40 p-4 rounded-xl space-y-3">
                  <h4 className="font-extrabold text-xs text-teal-800 dark:text-teal-400 uppercase tracking-wider">
                    {t.confirmDetails}
                  </h4>
                  <div className="text-xs space-y-1 shadow-inner p-2.5 bg-white dark:bg-slate-900 rounded-lg">
                    <div><span className="text-slate-450">Name:</span> <strong>{currentUser?.name || 'Jagan Nathan'}</strong></div>
                    <div><span className="text-slate-450">Phone Number:</span> <strong>+91 {currentUser?.phone || '9876543210'}</strong></div>
                    <div><span className="text-slate-450">Verified status:</span> <strong>Yes (OTP confirmed)</strong></div>
                  </div>
                </div>

                {/* Shift Selector preference */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {t.confirmShift}
                  </label>
                  <select
                    value={selectedShift}
                    onChange={(e) => setSelectedShift(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs text-slate-850 dark:text-slate-100 font-semibold border border-slate-100 dark:border-slate-800 rounded-xl outline-none bg-slate-50 dark:bg-slate-900 cursor-pointer"
                    id="wizard-shift-dropdown"
                  >
                    <option>{selectedJob.shiftTiming}</option>
                    <option>Backup / On Call standby shift</option>
                  </select>
                </div>

                <div className="pt-4 flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setApplyStep(0)}
                  >
                    Back to Details
                  </Button>
                  <Button
                    variant="primary"
                    className="flex-[2]"
                    onClick={handleProceedApply}
                  >
                    Confirm & Proceed
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 2: ADD NOTE */}
            {applyStep === 2 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="space-y-2">
                  <label className="text-xs font-extrabold uppercase text-slate-400">
                    {t.noteToEmployer}
                  </label>
                  <textarea
                    placeholder={t.notePlaceholder}
                    value={candidateNote}
                    onChange={(e) => setCandidateNote(e.target.value)}
                    rows={4}
                    className="w-full p-4 text-xs font-semibold border border-slate-150 dark:border-slate-800 rounded-xl outline-none bg-transparent text-slate-850 dark:text-slate-105"
                    id="wizard-note-textarea"
                  />
                </div>

                <div className="bg-emerald-50/50 dark:bg-slate-800 p-3 rounded-xl border border-emerald-100/20 text-[10px] text-emerald-800 dark:text-emerald-400 leading-snug">
                  💡 Adding a 1-sentence note about why you are punctual increases your selection probability by up to 3x!
                </div>

                <div className="pt-4 flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setApplyStep(1)}
                  >
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    className="flex-[2] bg-emerald-600 hover:bg-emerald-700"
                    onClick={handleProceedApply}
                  >
                    Submit Application
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3: SUCCESS CONFIRMATION PIN */}
            {applyStep === 3 && (
              <div className="py-6 text-center space-y-6 animate-fadeIn">
                <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner shadow-emerald-500/10">
                  🎉
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">
                    {t.appSuccessTitle}
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-550 max-w-[280px] mx-auto leading-relaxed">
                    {t.appSuccessDesc}
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800 p-4 border border-slate-100 dark:border-slate-700 rounded-xl text-xs space-y-2 text-left">
                  <div className="flex justify-between font-bold text-slate-700 dark:text-slate-200">
                    <span>Job Applied:</span>
                    <span>{selectedJob.title}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Wage Package:</span>
                    <span className="text-teal-600 font-extrabold">₹{selectedJob.payAmount}/day</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Mobile Tracker:</span>
                    <span>Locked (+91 {currentUser?.phone})</span>
                  </div>
                </div>

                <div className="pt-4 flex flex-col gap-2">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setSelectedJob(null);
                      setApplyStep(0);
                      setCurrentView('applications'); // Go directly to dashboard applications view
                    }}
                  >
                    {t.viewAppStatus}
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedJob(null);
                      setApplyStep(0);
                    }}
                  >
                    {t.backToHome}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
