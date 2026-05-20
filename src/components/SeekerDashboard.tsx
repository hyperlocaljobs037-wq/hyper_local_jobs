import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { Button, Card, JobCard, EmptyState, Toast } from './Reusables';
import { Calendar, CheckCircle2, Heart, Share2, ClipboardList, Wallet, Sparkles, MessageCircle, AlertTriangle, Eye, RefreshCcw } from 'lucide-react';
import { Job, Application } from '../types';

export const SeekerDashboard: React.FC = () => {
  const {
    language,
    applications,
    jobs,
    savedJobIds,
    toggleSaveJob,
    applyForJob,
    setCurrentView,
    addNotification
  } = useApp();

  const t = translations[language];

  // Active dashboard tab state
  const [activeTab, setActiveTab] = useState<'applications' | 'saved' | 'earnings'>('applications');
  
  // Filter for applications
  const [appFilter, setAppFilter] = useState<'all' | 'active' | 'hired' | 'rejected'>('all');

  // Saved jobs sorting state
  const [savedSortBy, setSavedSortBy] = useState<'recent' | 'pay' | 'distance'>('recent');

  // Toast notifications trigger
  const [toastMsg, setToastMsg] = useState('');

  // 1. Applications Filter trigger
  const filteredApps = applications.filter(app => {
    if (appFilter === 'all') return true;
    if (appFilter === 'active') return ['applied', 'viewed', 'shortlisted'].includes(app.status);
    return app.status === appFilter;
  });

  // Calculate potential earnings (Shortlisted / Hired apps sum assuming typical duration)
  const potentialEarningSum = applications
    .filter(app => ['shortlisted', 'hired'].includes(app.status))
    .reduce((val, app) => val + app.payAmount, 0);

  const completedJobsCount = applications.filter(app => app.status === 'hired').length;
  const averageDailyRate = completedJobsCount > 0 
    ? Math.round(applications.filter(app => app.status === 'hired').reduce((sum, app) => sum + app.payAmount, 0) / completedJobsCount)
    : 650; // standard fallback average

  // 2. Saved Jobs parsing definitions
  const savedJobs = jobs.filter(job => savedJobIds.includes(job.id));

  // Sort Saved Jobs
  const sortedSavedJobs = [...savedJobs].sort((a, b) => {
    if (savedSortBy === 'pay') return b.payAmount - a.payAmount;
    if (savedSortBy === 'distance') return a.distance - b.distance;
    return 1; // logical fallback for recently added
  });

  // Share earnings template
  const handleShareEarnings = () => {
    const textStr = `⚡ QuickGig Ambattur Daily Pay Success!\nThis week I unlocked potential Chennai earnings of ₹${potentialEarningSum} across ${completedJobsCount} gigs.\nJoin the neighborhood revolution! Find work, earn today!`;
    navigator.clipboard.writeText(textStr);
    setToastMsg('Earnings link copied to clipboard! Share on WhatsApp 💬');
    addNotification('WhatsApp Share 💬', 'Copied formatted earnings flex report to clipboard.', 'status');
  };

  const handleReapply = (app: Application) => {
    applyForJob(app.jobId, "Reapplying for same shift - I am fully available!", app.selectedShift || "Morning Shift");
    setToastMsg(`Successfully reapplied for ${app.jobTitle}!`);
    addNotification('Reapplied 🔄', `Triggered reapply process for ${app.jobTitle}.`, 'status');
  };

  // Status timeline nodes visual progress helper
  const renderTimeline = (status: string) => {
    const steps = ['applied', 'viewed', 'shortlisted', 'hired'];
    const activeIdx = steps.indexOf(status);

    if (status === 'rejected') {
      return (
        <div className="flex gap-2 items-center bg-red-50 p-2 text-xs text-red-650 border border-red-100 rounded-xl mt-3 font-semibold justify-center">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>Application rejected by employer. Tap reapply to try again.</span>
        </div>
      );
    }

    return (
      <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800/80 space-y-2">
        <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider text-left">
          {t.statusTimeline}
        </span>
        <div className="flex justify-between items-center relative py-1 px-1">
          {/* Connector Line */}
          <div className="absolute top-1/2 left-4 right-4 h-1 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 z-0" />
          <div 
            className="absolute top-1/2 left-4 h-1 bg-teal-500 -translate-y-1/2 z-0 transition-all duration-500" 
            style={{ width: `${activeIdx >= 0 ? (activeIdx / 3) * 100 : 0}%` }}
          />

          {steps.map((stepName, index) => {
            const isCompleted = index <= activeIdx;
            const isCurrent = index === activeIdx;
            return (
              <div key={stepName} className="flex flex-col items-center gap-1 z-10">
                <div 
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] sm:text-xs transition-colors duration-300 ${isCurrent ? 'bg-teal-600 text-white shadow-md ring-4 ring-teal-100 dark:ring-teal-950' : isCompleted ? 'bg-teal-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                >
                  {isCompleted ? '✓' : index + 1}
                </div>
                <span className={`text-[9px] uppercase font-bold tracking-tight capitalize ${isCurrent ? 'text-teal-600 font-extrabold' : 'text-slate-400'}`}>
                  {stepName}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 px-1 min-h-[44px]" id="seeker-dashboard">
      {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg('')} />}

      {/* THREE STRAP TAB BUTTONS */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-150/40">
        <button
          onClick={() => setActiveTab('applications')}
          className={`py-2 px-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeTab === 'applications' ? 'bg-white dark:bg-slate-900 text-teal-600 shadow-sm' : 'text-slate-500'}`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          <span>Apps</span>
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`py-2 px-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeTab === 'saved' ? 'bg-white dark:bg-slate-900 text-teal-600 shadow-sm' : 'text-slate-500'}`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>Saved</span>
        </button>

        <button
          onClick={() => setActiveTab('earnings')}
          className={`py-2 px-1 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeTab === 'earnings' ? 'bg-white dark:bg-slate-900 text-teal-600 shadow-sm' : 'text-slate-500'}`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>Pay Ledger</span>
        </button>
      </div>

      {/* ==================== 1. MY APPLICATIONS TAB ==================== */}
      {activeTab === 'applications' && (
        <div className="space-y-4 animate-fadeIn" id="applications-panel">
          {/* Filtering straps */}
          <div className="flex justify-between items-center pb-1">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100">
              {t.applicationsTab}
            </h3>
            
            <div className="flex gap-1">
              {(['all', 'active', 'hired'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setAppFilter(f)}
                  className={`px-3 py-1 text-[10px] font-extrabold uppercase rounded-lg border transition-colors cursor-pointer ${appFilter === f ? 'bg-teal-50 border-teal-300 text-teal-700' : 'bg-transparent border-slate-200 dark:border-slate-700 text-slate-500'}`}
                >
                  {f === 'all' ? 'All' : f === 'active' ? 'Active' : 'Shortlisted/Hired'}
                </button>
              ))}
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <EmptyState
              title="No applications lodged"
              desc="You haven't submitted job applications yet. Head back to the discovery board to find instant daily gigs!"
              ctaText="Browse Jobs"
              onCtaClick={() => setCurrentView('home')}
            />
          ) : (
            <div className="space-y-3.5">
              {filteredApps.map(app => (
                <Card key={app.id} className="relative overflow-hidden border-l-4 border-l-teal-500 text-left">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-slate-400 block">
                        {app.companyName} ({app.area})
                      </span>
                      <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm md:text-base leading-snug">
                        {app.jobTitle}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Applied: {app.appliedDate}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-extrabold text-teal-600 dark:text-teal-400 block">
                        ₹{app.payAmount}
                      </span>
                      <span className="text-[9px] uppercase font-bold text-slate-400">
                        {app.payType === 'daily' ? 'Per Day' : app.payType}
                      </span>
                    </div>
                  </div>

                  {app.noteToEmployer && (
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl text-xs text-slate-500 dark:text-slate-450 mt-3 border border-dashed border-slate-100 dark:border-slate-800 leading-normal">
                      <strong>My Note:</strong> &ldquo;{app.noteToEmployer}&rdquo;
                    </div>
                  )}

                  {/* Status track visuals */}
                  {renderTimeline(app.status)}

                  {/* WhatsApp contact overlay if state reached viewing or shortlists */}
                  {['shortlisted', 'hired'].includes(app.status) && (
                    <div className="flex gap-2 mt-4 pt-3 border-t border-slate-50 dark:border-slate-800/80">
                      <a
                        href={`https://wa.me/${app.employerWhatsApp}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 text-center bg-emerald-600 hover:bg-emerald-700 text-white min-h-[44px] rounded-xl text-xs font-bold leading-[44px] block flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-600/10 active:scale-98"
                      >
                        <MessageCircle className="w-4 h-4 fill-white" />
                        <span>Chat on WhatsApp</span>
                      </a>
                    </div>
                  )}

                  {/* Reapply action if expired / rejected */}
                  {app.status === 'rejected' && (
                    <div className="mt-3 flex justify-end">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleReapply(app)}
                        className="flex items-center gap-1 text-[10px]"
                      >
                        <RefreshCcw className="w-3 h-3" />
                        <span>Reapply Fast</span>
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== 2. SAVED JOBS TAB ==================== */}
      {activeTab === 'saved' && (
        <div className="space-y-4 animate-fadeIn" id="saved-panel">
          <div className="flex justify-between items-center pb-1">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100">
              {t.savedJobsTab}
            </h3>

            {/* Sorting trigger */}
            <select
              value={savedSortBy}
              onChange={(e) => setSavedSortBy(e.target.value as any)}
              className="text-xs font-semibold px-2 py-1 rounded bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
            >
              <option value="recent">Sort: Saved Recently</option>
              <option value="pay">Sort: High Pay Desc</option>
              <option value="distance">Sort: Nearest Distance</option>
            </select>
          </div>

          {sortedSavedJobs.length === 0 ? (
            <EmptyState
              title="No saved gigs yet"
              desc="Double tap the heart outline badge on Chennai job cards to catalog interesting gigs here for quick decision making later."
              ctaText="Find Jobs Now"
              onCtaClick={() => setCurrentView('home')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedSavedJobs.map(job => (
                <div key={job.id} className="relative">
                  {/* Urgent warning banner banner closed in 2hr */}
                  <div className="absolute top-0 right-10 bg-orange-500 text-white font-extrabold text-[9px] px-2.5 py-0.5 rounded-bl-xl rounded-tr-xl z-10 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>CLOSES IN 2 HOURS</span>
                  </div>

                  <JobCard
                    job={job}
                    onSelect={() => {}}
                    onApplyClick={(e) => applyForJob(job.id, "Auto applying from your Saved Jobs ledger", job.shiftTiming)}
                  />
                  
                  {/* Quick unsave trigger button outside */}
                  <button
                    onClick={() => toggleSaveJob(job.id)}
                    className="absolute bottom-4 left-4 text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1 cursor-pointer"
                  >
                    Unsave Heart
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== 3. EARNINGS TRACKER TAB ==================== */}
      {activeTab === 'earnings' && (
        <div className="space-y-5 text-left animate-fadeIn" id="earnings-panel">
          <div className="pb-1 border-b border-slate-50 dark:border-slate-800">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100">
              {t.earningsTab}
            </h3>
            <p className="text-xs text-slate-400 leading-snug">
              Uncut wages ledger calculated from hired same-day or weekly gigs.
            </p>
          </div>

          {/* Core financial ledger card */}
          <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-teal-900 p-6 rounded-3xl text-white shadow-xl space-y-4 select-none relative overflow-hidden">
            <div className="absolute -bottom-12 -right-8 w-40 h-40 bg-teal-500/10 rounded-full blur-xl" />
            <div className="absolute top-2 right-4 text-xs bg-teal-500/20 text-teal-300 font-extrabold px-3 py-1 rounded-full border border-teal-500/30">
              COMMISSION FREE GIGS
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Potential Earns (This Month)
              </span>
              <h2 className="text-3xl font-black tracking-tight text-white">
                ₹{potentialEarningSum > 0 ? potentialEarningSum : '2,450'}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-xs">
              <div>
                <span className="text-slate-400 block font-semibold">{t.jobsCompleted}</span>
                <strong className="text-sm text-slate-100">{completedJobsCount > 0 ? completedJobsCount : '3'} Completed</strong>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold">{t.averageRate}</span>
                <strong className="text-sm text-slate-100">₹{averageDailyRate} / Day</strong>
              </div>
            </div>
          </div>

          {/* AI Smart match suggestion metrics */}
          <div className="bg-teal-50/50 dark:bg-slate-900 border border-teal-100/40 p-4 rounded-2xl flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-1 flex-shrink-0 animate-pulse" />
            <div className="text-xs leading-normal">
              <h5 className="font-extrabold text-slate-800 dark:text-slate-100">AI Personal Growth Tip:</h5>
              <p className="text-slate-550 mt-0.5">
                Catering helper gigs in T. Nagar are currently paying 1.5x higher than average Ambattur rates on weekends. Increase area distance slider to unlock full Chennai earnings!
              </p>
            </div>
          </div>

          {/* Earn history list ledger */}
          <div className="space-y-2.5">
            <span className="text-xs font-bold text-slate-400 block uppercase tracking-wider">
              Work ledger audit log
            </span>

            {applications.filter(app => app.status === 'hired').length === 0 ? (
              /* Sample history rows for display proof if they have zero hired ones */
              <div className="space-y-2">
                {[
                  { title: 'Screen Printer offset operative', company: 'Srinivasa Printers', pay: 650, date: '1d ago', zone: 'Purasaiwakkam' },
                  { title: 'Wedding helper hospitality', company: 'Annam Catering', pay: 750, date: '3d ago', zone: 'T. Nagar' },
                  { title: 'Kitchen Assistant loader helper', company: 'Saravana Bhavan', pay: 600, date: '5d ago', zone: 'Mylapore' }
                ].map((row, idx) => (
                  <div key={idx} className="p-3.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex justify-between items-center">
                    <div>
                      <h5 className="font-bold text-slate-800 dark:text-slate-200 text-xs md:text-sm">{row.title}</h5>
                      <span className="text-[10px] text-slate-400">{row.company} • {row.zone} • {row.date}</span>
                    </div>

                    <div className="text-right">
                      <strong className="text-teal-600 text-sm font-black">₹{row.pay}</strong>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">COMPLETED</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              applications
                .filter(app => app.status === 'hired')
                .map(app => (
                  <div key={app.id} className="p-3.5 bg-white dark:bg-slate-930 border border-slate-100 dark:border-slate-800 rounded-2xl flex justify-between items-center text-left">
                    <div>
                      <h5 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">{app.jobTitle}</h5>
                      <span className="text-[10px] text-slate-400">{app.companyName} • {app.area} • Applied {app.appliedDate}</span>
                    </div>

                    <div className="text-right">
                      <strong className="text-teal-600 text-sm font-black">₹{app.payAmount}</strong>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">COMPLETED</span>
                    </div>
                  </div>
                ))
            )}
          </div>

          <Button
            variant="whatsapp"
            onClick={handleShareEarnings}
            className="w-full text-xs min-h-[44px]"
          >
            <Share2 className="w-4 h-4 mr-1.5" />
            {t.shareEarnings}
          </Button>
        </div>
      )}
    </div>
  );
};
