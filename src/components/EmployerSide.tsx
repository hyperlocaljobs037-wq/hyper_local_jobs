import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { Button, Card, BottomSheet, EmptyState, Toast } from './Reusables';
import { Plus, Users, UserCheck, Eye, Clipboard, Star, MessageSquare, DollarSign, ArrowRight, ShieldCheck, CheckSquare } from 'lucide-react';
import { CHENNAI_ZONES, JOB_CATEGORIES } from '../data/mockData';
import { Job, JobCategory, ApplicationStatus } from '../types';

export const EmployerSide: React.FC = () => {
  const {
    language,
    jobs,
    addJob,
    applications,
    updateApplicationStatus,
    addNotification
  } = useApp();

  const t = translations[language];

  // Active subview: 'dashboard' or 'post-wizard'
  const [employerSubView, setEmployerSubView] = useState<'dashboard' | 'post-wizard'>('dashboard');

  // Selected applicants tracking
  const [selectedAppIdForRating, setSelectedAppIdForRating] = useState<string | null>(null);
  
  // Post Job Form State
  const [postStep, setPostStep] = useState(1);
  const [jobTitle, setJobTitle] = useState('Wedding Catering helper');
  const [jobCat, setJobCat] = useState<JobCategory>('events');
  const [slotsNeeded, setSlotsNeeded] = useState(5);
  const [payAmount, setPayAmount] = useState(650);
  const [payType, setPayType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [shiftType, setShiftType] = useState<'morning' | 'evening' | 'night' | 'weekend'>('evening');
  const [startDate, setStartDate] = useState('Tomorrow');
  const [duration, setDuration] = useState('1 Day');
  const [selectedArea, setSelectedArea] = useState('T. Nagar');
  const [paySameDay, setPaySameDay] = useState(true);
  const [jobDescription, setJobDescription] = useState('We need polite waiters for a catering buffet in Chennai hall on weekend. Dinner and transport provided.');
  const [requirementsText, setRequirementsText] = useState('Must wear black shoes, punctual arrival');
  
  // Razorpay selected tier
  const [billingTier, setBillingTier] = useState<'basic' | 'featured' | 'premium'>( 'featured' );

  // Rating state
  const [ratingVal, setRatingVal] = useState(5);
  const [ratingTags, setRatingTags] = useState<string[]>(['Punctual', 'Hard Working']);
  const [writtenReview, setWrittenReview] = useState('');

  // Toast notifier
  const [toastMsg, setToastMsg] = useState('');

  // Calculations for stats
  const activeJobsCount = jobs.filter(j => j.employerId === 'emp_user' || j.id.startsWith('job_')).length;
  // Total applications for employer's active jobs
  const employerApps = applications.filter(app => app.jobId.startsWith('job_') || app.id.startsWith('app_'));

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Call Context addJob
    addJob({
      title: jobTitle,
      companyName: 'Chennai Elite Merchants',
      category: jobCat,
      area: selectedArea,
      distance: Math.round(Math.random() * 5 + 1),
      payAmount,
      payType,
      shiftTiming: shiftType === 'morning' ? '6 AM - 2 PM' : shiftType === 'evening' ? '2 PM - 10 PM' : '10 PM - 6 AM',
      shiftType,
      urgency: true,
      slotsTotal: slotsNeeded,
      requirements: requirementsText ? requirementsText.split(',').map(r => r.trim()) : ['Punctuality', 'Tamil speaking'],
      description: jobDescription,
      whatToBring: ['Aadhaar card copy', 'Polite uniform dress'],
      duration,
      payOnSameDay: paySameDay
    });

    setToastMsg('Job posted! Live on Chennai Job board ⚡');
    setEmployerSubView('dashboard');
    setPostStep(1); // Reset
  };

  const handleStatusChange = (appId: string, status: ApplicationStatus) => {
    updateApplicationStatus(appId, status);
    setToastMsg(`Applicant status updated to ${status.toUpperCase()}!`);
    
    if (status === 'shortlisted') {
      addNotification('Applicant short-listed 🎉', 'The applicant has been shortlisted. They are notified to text you via WhatsApp!', 'applicant');
    }
  };

  const handleRatingTagToggle = (tag: string) => {
    setRatingTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmitRating = () => {
    if (selectedAppIdForRating) {
      updateApplicationStatus(selectedAppIdForRating, 'hired');
      setToastMsg('Worker rated successfully. Released payout approval notification! 💸');
      setSelectedAppIdForRating(null);
      setRatingVal(5);
      setRatingTags(['Punctual', 'Hard Working']);
      setWrittenReview('');
    }
  };

  const popularJobTitles = [
    'Wedding Event Assistant',
    'Festival Cashier Clerk',
    'Logistics Delivery Rider',
    'Supermarket Stock Helper',
    'Restaurant Kitchen Dishwasher'
  ];

  return (
    <div className="space-y-6 text-left" id="employer-side">
      {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg('')} />}

      {/* ==================== SCREEN A: EMPLOYER MAIN DASHBOARD ==================== */}
      {employerSubView === 'dashboard' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Header section with Post Job FAB */}
          <div className="flex justify-between items-center bg-teal-50/40 dark:bg-slate-900 border border-teal-150/20 p-5 rounded-3xl select-none">
            <div>
              <span className="text-[10px] text-teal-600 dark:text-teal-400 font-extrabold uppercase bg-teal-100/45 px-3 py-1 rounded-full">
                {t.employerDashboard}
              </span>
              <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 mt-2">
                Manage Temp Workers
              </h2>
            </div>
            
            <Button
              variant="primary"
              size="sm"
              onClick={() => setEmployerSubView('post-wizard')}
              className="flex items-center gap-1.5 min-h-[44px] rounded-xl relative shadow-md shadow-teal-500/10"
            >
              <Plus className="w-5 h-5" />
              <span>{t.postJobFab}</span>
            </Button>
          </div>

          {/* Quick Metrics grid */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="flex flex-col items-start gap-1 justify-center p-5 select-none bg-indigo-50/20 dark:bg-slate-900">
              <Clipboard className="w-5 h-5 text-indigo-600" />
              <span className="text-[11px] text-slate-400 font-bold uppercase mt-1">Active Positions</span>
              <strong className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{activeJobsCount} Gigs</strong>
            </Card>

            <Card className="flex flex-col items-start gap-1 justify-center p-5 select-none bg-teal-50/20 dark:bg-slate-900">
              <Users className="w-5 h-5 text-teal-650" />
              <span className="text-[11px] text-slate-400 font-bold uppercase mt-1">Active Applicants</span>
              <strong className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{employerApps.length} workers</strong>
            </Card>
          </div>

          {/* APPLICANT TRACKER LIST */}
          <div className="space-y-3.5">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-base font-black text-slate-800 dark:text-slate-100">
                Active Applicants Tracker
              </h3>
              <span className="text-xs font-bold text-slate-400">{employerApps.length} pending</span>
            </div>

            {employerApps.length === 0 ? (
              <EmptyState
                title="No applicants yet"
                desc="Launch a job listing and see reliable Chennai candidates applying here within 30 minutes. Highlight same-day pay to attract helpers fast!"
                ctaText="Post a Job Now"
                onCtaClick={() => setEmployerSubView('post-wizard')}
              />
            ) : (
              <div className="space-y-3.5">
                {employerApps.map(app => (
                  <Card key={app.id} className="relative overflow-hidden border-t-2 border-t-amber-500 text-left">
                    <div className="flex justify-between items-start gap-2.5">
                      <div className="flex gap-2.5 items-start">
                        <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl flex items-center justify-center text-xl font-black">
                          🧑
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                              {app.id.startsWith('app_1') ? 'Murugan' : 'Karthik Rao'}
                            </span>
                            <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450 text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
                              98% AI MATCH
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-450 block">Preferred Area: {app.area}</span>
                          <span className="text-[10px] text-teal-600 font-bold mt-1 block uppercase">Job: {app.jobTitle}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="bg-slate-50 dark:bg-slate-800 px-2 py-1 text-[10px] font-extrabold uppercase rounded-lg text-slate-500">
                          {app.status}
                        </span>
                        <div className="text-[9px] mt-1 text-slate-400">Date: {app.appliedDate}</div>
                      </div>
                    </div>

                    {app.noteToEmployer && (
                      <div className="bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl text-xs text-slate-500 mt-3 border border-slate-100 dark:border-slate-800">
                        <strong>Worker Note:</strong> &ldquo;{app.noteToEmployer}&rdquo;
                      </div>
                    )}

                    {/* Interactive action row */}
                    <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-800 flex gap-2">
                      {app.status === 'applied' && (
                        <>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleStatusChange(app.id, 'rejected')}
                            className="flex-1 min-h-[36px]"
                          >
                            Reject
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleStatusChange(app.id, 'shortlisted')}
                            className="flex-1 min-h-[36px]"
                          >
                            Shortlist
                          </Button>
                        </>
                      )}

                      {app.status === 'shortlisted' && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedAppIdForRating(app.id);
                              setRatingVal(5);
                            }}
                            className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-1.5 text-xs rounded-xl cursor-pointer active:scale-95 text-center min-h-[36px]"
                          >
                            ✓ Mark Hired & Rate
                          </button>
                        </>
                      )}

                      {app.status === 'hired' && (
                        <div className="w-full flex items-center gap-1 bg-emerald-50 text-emerald-800 p-2.5 text-xs font-bold rounded-xl justify-center">
                          <UserCheck className="w-4 h-4 text-emerald-600" />
                          <span>Hired successfully! Released payment credentials</span>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== SCREEN B: POST A JOB WIZARD (UNDER 2 MIN) ==================== */}
      {employerSubView === 'post-wizard' && (
        <div className="space-y-5 animate-fadeIn" id="post-wizard-container">
          {/* Wizard Header navigation */}
          <div className="flex gap-2.5 items-center">
            <button
              onClick={() => {
                if (postStep > 1) {
                  setPostStep(prev => prev - 1);
                } else {
                  setEmployerSubView('dashboard');
                }
              }}
              className="p-2 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Back"
            >
              <ArrowRight className="w-5 h-5 rotate-180 text-slate-600" />
            </button>
            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">
                {t.postJobTitle}
              </h3>
              <p className="text-[11px] text-slate-400">Step {postStep} of 4</p>
            </div>
          </div>

          {/* Form wrapper */}
          <form onSubmit={handleCreatePost} className="space-y-5 pb-8">
            
            {/* STEP 1: BASIC INFO */}
            {postStep === 1 && (
              <div className="space-y-4 animate-fadeIn">
                <h4 className="text-xs font-extrabold uppercase text-slate-400">{t.stepBasic}</h4>

                {/* Title suggestions */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Job Designation</label>
                  <select
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full p-3 border-2 border-slate-100 dark:border-slate-800 focus:border-teal-500 rounded-xl outline-none bg-slate-50 dark:bg-slate-900 font-semibold text-xs md:text-sm cursor-pointer"
                    id="post-title-select"
                  >
                    {popularJobTitles.map(tOption => (
                      <option key={tOption} value={tOption}>{tOption}</option>
                    ))}
                  </select>
                </div>

                {/* Category selectors */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Select work Category</label>
                  <div className="grid grid-cols-4 gap-2">
                    {JOB_CATEGORIES.map(categoryItem => {
                      const isSelected = jobCat === categoryItem.id;
                      return (
                        <button
                          key={categoryItem.id}
                          type="button"
                          onClick={() => setJobCat(categoryItem.id)}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-pointer ${isSelected ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/20 text-teal-800' : 'border-slate-100 dark:border-slate-800 text-slate-500 bg-transparent'}`}
                        >
                          <span className="text-xl mb-1">{categoryItem.emoji}</span>
                          <span className="text-[9px] font-bold text-center truncate w-full uppercase">{language === 'en' ? categoryItem.labelEn : categoryItem.labelTa}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Worker counts stepper */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">{t.peopleNeeded}</label>
                  <div className="flex items-center gap-4 max-w-xs p-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl justify-between">
                    <button
                      type="button"
                      onClick={() => setSlotsNeeded(prev => Math.max(1, prev - 1))}
                      className="w-10 h-10 bg-white dark:bg-slate-800 hover:bg-slate-100 rounded-lg text-lg font-bold flex items-center justify-center border border-slate-100 dark:border-slate-800 select-none cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-extrabold text-base text-slate-800 dark:text-slate-105">{slotsNeeded} Helpers</span>
                    <button
                      type="button"
                      onClick={() => setSlotsNeeded(prev => Math.min(50, prev + 1))}
                      className="w-10 h-10 bg-white dark:bg-slate-800 hover:bg-slate-100 rounded-lg text-lg font-bold flex items-center justify-center border border-slate-100 dark:border-slate-800 select-none cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="pt-4">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => setPostStep(2)}
                    className="w-full"
                  >
                    Next: Pay & Timing
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 2: PAY & TIMING */}
            {postStep === 2 && (
              <div className="space-y-4 animate-fadeIn">
                <h4 className="text-xs font-extrabold uppercase text-slate-400">{t.stepPay}</h4>

                {/* AI Salary advice mock */}
                <div className="bg-teal-50/50 dark:bg-slate-800/40 border border-teal-150/10 p-4 rounded-2xl flex items-start gap-2.5">
                  <DollarSign className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs">
                    <h5 className="font-extrabold text-slate-800 dark:text-slate-100">{t.aiSalaryAdvice}</h5>
                    <p className="text-slate-500 mt-0.5">
                      Average payout for Catering helpers in T. Nagar is **₹550–₹700/day**. Offering ₹650+ gets up to **3x more applicants** within 30 minutes!
                    </p>
                  </div>
                </div>

                {/* Pay amount slider */}
                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-xs">
                    <span className="text-slate-500 uppercase">Payout amount</span>
                    <span className="text-teal-600 font-black text-sm">₹{payAmount}</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={2000}
                    step={50}
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer accent-teal-650"
                  />
                </div>

                {/* Pay Cycle toggles */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">{t.payTypeLabel}</label>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-50 dark:bg-slate-850 rounded-xl">
                    {(['daily', 'weekly', 'monthly'] as const).map(cycle => (
                      <button
                        key={cycle}
                        type="button"
                        onClick={() => setPayType(cycle)}
                        className={`py-1.5 text-xs font-bold rounded-lg uppercase cursor-pointer transition-colors ${payType === cycle ? 'bg-white dark:bg-slate-900 shadow text-teal-600' : 'text-slate-500'}`}
                      >
                        {cycle}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Shift selectivity */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Shift Preference</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'morning', label: 'Morning' },
                      { id: 'evening', label: 'Evening' },
                      { id: 'night', label: 'Night' },
                      { id: 'weekend', label: 'Weekend' }
                    ].map(sh => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => setShiftType(sh.id as any)}
                        className={`py-2 text-[11px] font-bold rounded-xl border cursor-pointer ${shiftType === sh.id ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/20 text-teal-800' : 'border-slate-100 dark:border-slate-850 text-slate-500'}`}
                      >
                        {sh.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Start Date & Duration */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-550 uppercase">Start Date</label>
                    <input
                      type="text"
                      placeholder="Tomorrow"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold border-2 border-slate-100 dark:border-slate-800 rounded-xl bg-transparent outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-550 uppercase">Project Duration</label>
                    <select
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-semibold border-2 border-slate-100 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 outline-none cursor-pointer"
                    >
                      <option>1 Day</option>
                      <option>3 Days</option>
                      <option>Weekly</option>
                      <option>Ongoing</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => setPostStep(3)}
                    className="w-full"
                  >
                    Next: Location & Description
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 3: LOCATION & DESCRIPTION */}
            {postStep === 3 && (
              <div className="space-y-4 animate-fadeIn">
                <h4 className="text-xs font-extrabold uppercase text-slate-400">{t.stepLocation}</h4>

                {/* Area Dropdown */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">{t.areaConfirm}</label>
                  <select
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="w-full p-3 border-2 border-slate-100 dark:border-slate-850 rounded-xl outline-none bg-slate-50 dark:bg-slate-900 font-semibold cursor-pointer"
                    id="post-area-select"
                  >
                    {CHENNAI_ZONES.map(zone => (
                      <option key={zone} value={zone}>{zone}</option>
                    ))}
                  </select>
                </div>

                {/* Same day payout verified checkbox status */}
                <label className="flex items-center justify-between p-3.5 border border-slate-100 dark:border-slate-800 bg-slate-5/40 hover:bg-slate-50 rounded-2xl cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">{t.sameDayFlag}</span>
                    <span className="text-[10px] text-slate-400">Guarantees payout will be completed right after shift. Draws 2x more applicants.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={paySameDay}
                    onChange={(e) => setPaySameDay(e.target.checked)}
                    className="rounded border-slate-350 text-teal-650 focus:ring-teal-500 cursor-pointer"
                  />
                </label>

                {/* Brief description text block */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-500 uppercase">Brief Description</span>
                    <span className="text-slate-400 font-normal">{jobDescription.length}/150 chars</span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={150}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="w-full p-3 text-xs border-2 border-slate-100 dark:border-slate-800 rounded-xl outline-none bg-transparent"
                    placeholder="Provide details on hours, snacks, transport..."
                  />
                </div>

                {/* Requirements tags free text */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-550 uppercase">Requirements (comma-separated list)</label>
                  <input
                    type="text"
                    value={requirementsText}
                    onChange={(e) => setRequirementsText(e.target.value)}
                    className="w-full p-3 text-xs border-2 border-slate-100 dark:border-slate-800 rounded-xl outline-none bg-transparent"
                    placeholder="e.g. Bring own phone, must speak Tamil, clean white shirt"
                  />
                </div>

                <div className="pt-4">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => setPostStep(4)}
                    className="w-full"
                  >
                    Next: Launch Review
                  </Button>
                </div>
              </div>
            )}

            {/* STEP 4: REVIEW & PAY */}
            {postStep === 4 && (
              <div className="space-y-4 animate-fadeIn">
                <h4 className="text-xs font-extrabold uppercase text-slate-400">{t.stepPrice}</h4>

                {/* Simulated payment Tier list */}
                <div className="space-y-2.5">
                  <label className="text-xs font-bold text-slate-550 uppercase">Select Job Reach Tier</label>
                  
                  {[
                    { id: 'basic', label: '₹99 Basic Plan', desc: 'Reach local ward seekers. Expires in 48 hrs.' },
                    { id: 'featured', label: '₹199 Highlighted Featured Plan', desc: 'Auto WhatsApp pushes to verified local groups. Highly recommended.' },
                    { id: 'premium', label: '₹299 Premium Supreme Reach', desc: 'Reach 5x larger radius + active 98% AI match score candidates manual screening.' }
                  ].map(tier => (
                    <div
                      key={tier.id}
                      onClick={() => setBillingTier(tier.id as any)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${billingTier === tier.id ? 'border-teal-500 bg-teal-50/20' : 'border-slate-100 dark:border-slate-850 hover:border-slate-200'}`}
                    >
                      <div className="flex justify-between items-center text-xs">
                        <div>
                          <strong className="text-slate-800 dark:text-slate-150 font-bold block">{tier.label}</strong>
                          <span className="text-[10px] text-slate-400 mt-0.5 leading-snug">{tier.desc}</span>
                        </div>
                        <input
                          type="radio"
                          checked={billingTier === tier.id}
                          onChange={() => {}}
                          className="text-teal-600 focus:ring-teal-500 cursor-pointer"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 p-4 rounded-2xl space-y-2">
                  <h5 className="text-[10px] text-slate-400 font-extrabold uppercase">Bill summary invoice</h5>
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold">
                    <span>Listing Fee:</span>
                    <span>{billingTier === 'basic' ? '₹99' : billingTier === 'featured' ? '₹199' : '₹299'}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-150/40 pb-2">
                    <span>IGST (18%):</span>
                    <span>₹{billingTier === 'basic' ? '18' : billingTier === 'featured' ? '36' : '54'}</span>
                  </div>
                  <div className="flex justify-between font-black text-sm text-slate-850 dark:text-slate-150 pt-1">
                    <span>Razorpay Total:</span>
                    <span className="text-teal-600 font-black">₹{billingTier === 'basic' ? '117' : billingTier === 'featured' ? '235' : '353'}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setPostStep(3)}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex-[2] bg-teal-650"
                  >
                    Verified Checkout & Launch
                  </Button>
                </div>
              </div>
            )}
          </form>
        </div>
      )}

      {/* RATING DIALOG BOTTOM SHEET MODAL */}
      <BottomSheet
        isOpen={selectedAppIdForRating !== null}
        onClose={() => setSelectedAppIdForRating(null)}
        title={t.pastWorkerRating}
      >
        <div className="space-y-5 text-left pb-6" id="rating-module">
          <div className="text-center space-y-2">
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full uppercase">
              Release Worker Payout
            </span>
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-150 leading-relaxed max-w-[280px] mx-auto">
              Please rate worker performance to help build their trust score inside the neighborhood!
            </h4>
          </div>

          {/* Stepper stars */}
          <div className="flex justify-center gap-2 py-2">
            {[1, 2, 3, 4, 5].map(starNum => (
              <button
                key={starNum}
                type="button"
                onClick={() => setRatingVal(starNum)}
                className="p-1 cursor-pointer hover:scale-110 active:scale-90 transition-transform focus:outline-none"
                title={`${starNum} Stars`}
              >
                <Star className={`w-8 h-8 ${starNum <= ratingVal ? 'text-amber-500 fill-amber-500' : 'text-slate-200 dark:text-slate-700'}`} />
              </button>
            ))}
          </div>

          {/* Quick Selection checklist labels */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase block">Quick Behavior Review Tags</label>
            <div className="flex flex-wrap gap-2">
              {['Punctual', 'Hard Working', 'No Show', 'Will Rehire'].map(tagItem => {
                const isSelected = ratingTags.includes(tagItem);
                return (
                  <button
                    key={tagItem}
                    type="button"
                    onClick={() => handleRatingTagToggle(tagItem)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${isSelected ? 'bg-teal-50 border-teal-400 text-teal-800 dark:bg-teal-950/20' : 'bg-transparent border-slate-200 dark:border-slate-800 text-slate-500'}`}
                  >
                    {tagItem === 'Punctual' ? 'Punctual' : tagItem === 'Hard Working' ? 'Hard Working' : tagItem === 'No Show' ? 'No Show 🔴' : 'Will Rehire'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Written text box comment */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-550 uppercase">Written comment (optional)</label>
            <textarea
              rows={2}
              value={writtenReview}
              onChange={(e) => setWrittenReview(e.target.value)}
              placeholder="Highly punctual event setup worker, completed everything ahead of block timing window."
              className="w-full text-xs p-3 border-2 border-slate-100 dark:border-slate-800 rounded-xl bg-transparent outline-none"
            />
          </div>

          <div className="pt-4 flex gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setSelectedAppIdForRating(null)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1 bg-emerald-600"
              onClick={handleSubmitRating}
            >
              Submit Rating & Payout
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
};
