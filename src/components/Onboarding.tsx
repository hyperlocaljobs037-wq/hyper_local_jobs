import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { Button, Card } from './Reusables';
import { MapPin, DollarSign, Users, Shield, Smartphone, RefreshCw, GraduationCap, CheckCircle } from 'lucide-react';
import { CHENNAI_ZONES, JOB_CATEGORIES } from '../data/mockData';
import { UserProfile } from '../types';

export const Onboarding: React.FC = () => {
  const {
    language,
    currentView,
    setCurrentView,
    onboardingStep,
    setOnboardingStep,
    currentRole,
    setCurrentRole,
    currentUser,
    setCurrentUser,
    authPhone,
    setAuthPhone,
    authOtpSent,
    setAuthOtpSent,
    addNotification
  } = useApp();

  const t = translations[language];

  // Slide index inside onboarding
  const [slideIndex, setSlideIndex] = useState(0);
  
  // OTP input digits
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  // Resend Timer countdown
  const [timer, setTimer] = useState(60);
  const [isResendDisabled, setIsResendDisabled] = useState(true);

  // Profile setup inputs (Seeker)
  const [seekerName, setSeekerName] = useState('');
  const [preferredArea, setPreferredArea] = useState('T. Nagar');
  const [availShift, setAvailShift] = useState({
    morning: true,
    evening: false,
    night: false,
    weekend: false
  });
  const [selectedCats, setSelectedCats] = useState<string[]>(['events', 'delivery']);
  const [isStudent, setIsStudent] = useState(false);
  const [collegeName, setCollegeName] = useState('');
  const [skills, setSkills] = useState('');

  // Profile setup inputs (Employer)
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Restaurant');
  const [businessArea, setBusinessArea] = useState('T. Nagar');
  const [whatsappNumber, setWhatsappNumber] = useState('');

  // Error reports
  const [authError, setAuthError] = useState('');

  // Countdown timer for resending OTP
  useEffect(() => {
    let interval: any;
    if (authOtpSent && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsResendDisabled(false);
    }
    return () => clearInterval(interval);
  }, [authOtpSent, timer]);

  // Handle slide transitions
  const handleNextSlide = () => {
    if (slideIndex < 2) {
      setSlideIndex(prev => prev + 1);
    } else {
      setOnboardingStep(1); // Move to role selection page
    }
  };

  const handleSkip = () => {
    setOnboardingStep(1); // Skip straight to role selection page
  };

  // OTP Autoadvance logic
  const handleOtpChange = (index: number, val: string) => {
    if (!/^\d*$/.test(val)) return; // numbers only
    
    const newDigits = [...otpDigits];
    newDigits[index] = val.slice(-1);
    setOtpDigits(newDigits);

    // Auto forward focus
    if (val && index < 5) {
      otpRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Backspace reverse focus
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  // Check if all 6 digits are filled to trigger auto verification
  useEffect(() => {
    if (otpDigits.every(d => d !== '') && authOtpSent) {
      handleOtpVerify();
    }
  }, [otpDigits]);

  const handleOtpSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (authPhone.length !== 10 || !/^\d+$/.test(authPhone)) {
      setAuthError('Please enter a valid 10-digit Chennai phone number.');
      return;
    }
    setAuthError('');
    setAuthOtpSent(true);
    setTimer(60);
    setIsResendDisabled(true);
  };

  const handleOtpVerify = () => {
    const fullCode = otpDigits.join('');
    // For local convenience, let's treat any 6 digit code as valid! (default mock code: 123456)
    if (fullCode.length === 6) {
      // Success, advance to Profile Setup Step
      setOnboardingStep(3);
    } else {
      setAuthError('Incorrect OTP entered. Use the preview default 1-2-3-4-5-6.');
    }
  };

  const handleWhatsappFallback = () => {
    setOtpDigits(['1', '2', '3', '4', '5', '6']);
    addNotification('WhatsApp Mock Verified 💬', 'Security context auto-filled via WhatsApp authentication.', 'status');
  };

  // Saving the Seeker/Employer profiles
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (currentRole === 'seeker') {
      if (!seekerName.trim()) {
        setAuthError('Name is required.');
        return;
      }
      
      const newProfile: UserProfile = {
        id: `seeker_${Date.now()}`,
        name: seekerName,
        phone: authPhone,
        role: 'seeker',
        preferredArea,
        availability: availShift,
        categories: selectedCats,
        isStudent,
        collegeName: isStudent ? collegeName : undefined,
        skills: skills ? skills.split(',').map(s => s.trim()) : [],
        trustScore: 4.8
      };
      
      setCurrentUser(newProfile);
      addNotification('Welcome to QuickGig! ⚡', `Profile created successfully. Let's find work, ${seekerName}!`, 'status');
      setCurrentView('home');
    } else {
      if (!businessName.trim() || !whatsappNumber.trim()) {
        setAuthError('Business Name and WhatsApp Number are required.');
        return;
      }

      const newProfile: UserProfile = {
        id: `employer_${Date.now()}`,
        name: businessName,
        phone: authPhone,
        role: 'employer',
        businessName,
        businessType,
        businessArea,
        whatsappNumber,
        isVerified: true
      };

      setCurrentUser(newProfile);
      addNotification('Welcome, Business Partner! 🤝', `Your Business profile ${businessName} is set up. Let's hire!`, 'status');
      setCurrentView('home');
    }
  };

  const handleCategoryToggle = (catId: string) => {
    setSelectedCats(prev => 
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    );
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-center max-w-md mx-auto px-4 py-8 bg-white dark:bg-slate-900 min-h-[44px]">
      {/* 1. Onboarding Slides */}
      {onboardingStep === 0 && (
        <div className="flex-1 flex flex-col justify-between" id="onboarding-slides">
          {/* Top Skip Button */}
          <div className="flex justify-end min-h-[44px]">
            <button
              onClick={handleSkip}
              className="text-sm font-semibold text-slate-400 hover:text-teal-600 dark:hover:text-teal-500 cursor-pointer p-2"
            >
              {t.skip}
            </button>
          </div>

          {/* Core swipe content block */}
          <div className="my-auto py-6 flex flex-col items-center text-center">
            {slideIndex === 0 && (
              <div className="space-y-6 animate-fadeIn">
                {/* Visual Art Box */}
                <div className="w-48 h-48 mx-auto rounded-full bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center text-5xl relative shadow-inner">
                  <MapPin className="w-16 h-16 text-teal-600 dark:text-teal-400 animate-bounce" />
                  {/* Decorative pins */}
                  <div className="absolute top-6 left-12 w-3 h-3 bg-teal-500 rounded-full animate-ping" />
                  <div className="absolute bottom-8 right-10 w-4 h-4 bg-teal-400 rounded-full opacity-70" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                    {t.onboardTitle1}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-[280px] mx-auto">
                    {t.onboardDesc1}
                  </p>
                </div>
              </div>
            )}

            {slideIndex === 1 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="w-48 h-48 mx-auto rounded-full bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center text-5xl relative shadow-inner">
                  <DollarSign className="w-16 h-16 text-teal-600 dark:text-teal-400 animate-pulse" />
                  <div className="absolute top-4 right-12 text-3xl font-bold text-emerald-500 animate-pulse">₹</div>
                  <div className="absolute bottom-6 left-8 text-2xl font-bold text-teal-600 animate-bounce">₹</div>
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                    {t.onboardTitle2}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-[280px] mx-auto">
                    {t.onboardDesc2}
                  </p>
                </div>
              </div>
            )}

            {slideIndex === 2 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="w-48 h-48 mx-auto rounded-full bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center text-5xl relative shadow-inner">
                  <Users className="w-16 h-16 text-teal-600 dark:text-teal-400" />
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-teal-600 text-white font-extrabold text-[10px] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                    500+ CHENNAI MERCHANTS
                  </div>
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                    {t.onboardTitle3}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-[280px] mx-auto">
                    {t.onboardDesc3}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Dots & CTA */}
          <div className="space-y-6">
            {/* Slide dots */}
            <div className="flex justify-center gap-2">
              {[0, 1, 2].map(idx => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-300 ${slideIndex === idx ? 'w-6 bg-teal-600' : 'w-2 bg-slate-200 dark:bg-slate-700'}`}
                />
              ))}
            </div>

            <Button
              variant="primary"
              className="w-full text-base min-h-[44px]"
              onClick={handleNextSlide}
            >
              {slideIndex === 2 ? t.getStarted : t.continue}
            </Button>
          </div>
        </div>
      )}

      {/* 2. Role Selection */}
      {onboardingStep === 1 && (
        <div className="flex-1 flex flex-col justify-between" id="role-selection">
          <div className="my-auto space-y-6">
            <div className="text-center space-y-2">
              <span className="text-teal-600 font-extrabold text-xs uppercase bg-teal-50 px-3 py-1 rounded-full">
                {t.appName} ⚡
              </span>
              <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">
                {t.roleSelecTitle}
              </h2>
            </div>

            <div className="space-y-4">
              {/* Seeker Card */}
              <div
                onClick={() => {
                  setCurrentRole('seeker');
                  setOnboardingStep(2); // Go to OTP verification step
                }}
                className={`p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer active:scale-98 ${currentRole === 'seeker' ? 'border-teal-500 bg-teal-50/20 dark:bg-teal-950/10' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-900'}`}
              >
                <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center text-2xl">
                    🛠️
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm md:text-base">
                      {t.roleSeekerTitle}
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 leading-snug">
                      {t.roleSeekerDesc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Employer Card */}
              <div
                onClick={() => {
                  setCurrentRole('employer');
                  setOnboardingStep(2);
                }}
                className={`p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer active:scale-98 ${currentRole === 'employer' ? 'border-teal-500 bg-teal-50/20 dark:bg-teal-950/10' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-900'}`}
              >
                <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-2xl">
                    💼
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm md:text-base">
                      {t.roleEmployerTitle}
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 leading-snug">
                      {t.roleEmployerDesc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 text-center block">
              Admin bypass: Just toggle modes anytime later in the dashboard!
            </span>
          </div>
        </div>
      )}

      {/* 3. OTP Phone Auth */}
      {onboardingStep === 2 && (
        <div className="flex-1 flex flex-col justify-center space-y-6" id="otp-auth">
          {!authOtpSent ? (
            /* PHONE INPUT */
            <form onSubmit={handleOtpSend} className="space-y-6">
              <div className="text-center space-y-2">
                <Smartphone className="w-12 h-12 text-teal-600 dark:text-teal-400 mx-auto" />
                <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">{t.otpTitle}</h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 max-w-[280px] mx-auto">
                  {t.otpEnterPhone}
                </p>
              </div>

              {authError && (
                <div className="bg-red-50 p-3 rounded-lg text-xs text-red-600 border border-red-100">
                  {authError}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Mobile Number
                </label>
                <div className="flex border-2 border-slate-200 dark:border-slate-700 focus-within:border-teal-500 rounded-xl overflow-hidden shadow-inner">
                  <div className="bg-slate-50 dark:bg-slate-800 px-3.5 flex items-center border-r border-slate-100 dark:border-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300">
                    +91
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="98765 43210"
                    value={authPhone}
                    onChange={(e) => setAuthPhone(e.target.value.replace(/\D/g, ''))}
                    className="flex-1 px-4 py-3 text-sm font-semibold outline-none focus:ring-0 bg-transparent text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full text-sm min-h-[44px]"
              >
                {t.sendOtp}
              </Button>
            </form>
          ) : (
            /* OTP DIGITS PANEL */
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <Shield className="w-12 h-12 text-teal-600 dark:text-teal-400 mx-auto" />
                <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Confirm Pin Code</h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed max-w-[280px] mx-auto">
                  {t.otpSentTo} <strong className="text-slate-700 dark:text-slate-300">+91 {authPhone}</strong>
                </p>
              </div>

              {authError && (
                <div className="bg-red-50 p-3 rounded-lg text-xs text-red-600 border border-red-100">
                  {authError}
                </div>
              )}

              {/* 6 Grid items */}
              <div className="flex justify-between gap-2 max-w-xs mx-auto">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={otpRefs[idx]}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-12 h-12 text-center text-lg font-bold border-2 border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-xl bg-transparent outline-none shadow-sm text-slate-800 dark:text-slate-100"
                    id={`otp-${idx}`}
                  />
                ))}
              </div>

              <div className="space-y-4">
                <Button
                  onClick={handleOtpVerify}
                  variant="primary"
                  className="w-full text-sm min-h-[44px]"
                >
                  {t.verifyOtp}
                </Button>

                {/* Resend and WhatsApp flow fallback info */}
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs text-slate-400">
                    {isResendDisabled ? (
                      t.resendIn.replace('{seconds}', String(timer))
                    ) : (
                      <button
                        onClick={handleOtpSend}
                        className="text-teal-600 dark:text-teal-400 font-bold hover:underline"
                      >
                        {t.resendOtp}
                      </button>
                    )}
                  </span>

                  <button
                    onClick={handleWhatsappFallback}
                    className="text-emerald-500 hover:text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center gap-1.5 p-2 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-lg"
                  >
                    {t.whatsappFallback}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. One-time Profile Setup Form */}
      {onboardingStep === 3 && (
        <div className="flex-1" id="profile-setup">
          <div className="space-y-4 mb-6 text-center">
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">
              {t.profileSetupTitle}
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Complete setup to gain instant access to Chennai vetted gig listings.
            </p>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-5 text-left pb-10">
            {currentRole === 'seeker' ? (
              /* SEEKER SPECIFIC PROFILE SETUP */
              <>
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    {t.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jagan Nathan"
                    value={seekerName}
                    onChange={(e) => setSeekerName(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border-2 border-slate-100 focus:border-teal-500 dark:border-slate-800 dark:focus:border-teal-500 rounded-xl bg-transparent text-slate-800 dark:text-slate-100 outline-none"
                    id="seeker-name-input"
                  />
                </div>

                {/* Preferred Area Chennai Dropdown */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    {t.preferredArea}
                  </label>
                  <select
                    value={preferredArea}
                    onChange={(e) => setPreferredArea(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border-2 border-slate-100 focus:border-teal-500 dark:border-slate-800 dark:focus:border-teal-500 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
                    id="seeker-area-input"
                  >
                    {CHENNAI_ZONES.map(z => (
                      <option key={z} value={z}>{z}</option>
                    ))}
                  </select>
                </div>

                {/* Shift Checkboxes */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    {t.availability}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex items-center gap-2 p-3 border border-slate-100 dark:border-slate-800 hover:border-teal-400/30 rounded-xl cursor-pointer bg-slate-50/50 dark:bg-slate-900/50">
                      <input
                        type="checkbox"
                        checked={availShift.morning}
                        onChange={(e) => setAvailShift({ ...availShift, morning: e.target.checked })}
                        className="rounded border-slate-300 dark:border-slate-700 text-teal-600 focus:ring-teal-500 cursor-pointer"
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.morningJob.split(' (')[0]}
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-3 border border-slate-100 dark:border-slate-800 hover:border-teal-400/30 rounded-xl cursor-pointer bg-slate-50/50 dark:bg-slate-900/50">
                      <input
                        type="checkbox"
                        checked={availShift.evening}
                        onChange={(e) => setAvailShift({ ...availShift, evening: e.target.checked })}
                        className="rounded border-slate-300 dark:border-slate-700 text-teal-600 focus:ring-teal-500 cursor-pointer"
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.eveningJob.split(' (')[0]}
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-3 border border-slate-100 dark:border-slate-800 hover:border-teal-400/30 rounded-xl cursor-pointer bg-slate-50/50 dark:bg-slate-900/50">
                      <input
                        type="checkbox"
                        checked={availShift.night}
                        onChange={(e) => setAvailShift({ ...availShift, night: e.target.checked })}
                        className="rounded border-slate-300 dark:border-slate-700 text-teal-600 focus:ring-teal-500 cursor-pointer"
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.nightJob.split(' (')[0]}
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-3 border border-slate-100 dark:border-slate-800 hover:border-teal-400/30 rounded-xl cursor-pointer bg-slate-50/50 dark:bg-slate-900/50">
                      <input
                        type="checkbox"
                        checked={availShift.weekend}
                        onChange={(e) => setAvailShift({ ...availShift, weekend: e.target.checked })}
                        className="rounded border-slate-300 dark:border-slate-700 text-teal-600 focus:ring-teal-500 cursor-pointer"
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.weekendJob}
                      </span>
                    </label>
                  </div>
                </div>

                {/* Category Tags Chippings */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    {t.categoriesInterest}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {JOB_CATEGORIES.map(cat => {
                      const isSelected = selectedCats.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryToggle(cat.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors ${isSelected ? 'bg-teal-600 text-white' : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
                        >
                          <span>{cat.emoji}</span>
                          <span>{language === 'en' ? cat.labelEn : cat.labelTa}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* College Student Status with dynamic field */}
                <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 border border-slate-100 dark:border-slate-800 rounded-2xl">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <GraduationCap className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                      <span className="text-xs md:text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {t.studentStatus}
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={isStudent}
                      onChange={(e) => setIsStudent(e.target.checked)}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                    />
                  </label>

                  {isStudent && (
                    <div className="animate-fadeIn space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400 block">
                        {t.collegeName}
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Loyola College, Chennai"
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        className="w-full px-3 py-2 text-xs border-2 border-slate-100 dark:border-slate-800 focus:border-teal-500 rounded-lg bg-transparent text-slate-800 dark:text-slate-100 outline-none"
                        id="seeker-college-input"
                      />
                    </div>
                  )}
                </div>

                {/* Free description Skills */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    {t.skillsLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={t.skillsPlaceholder}
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border-2 border-slate-100 focus:border-teal-500 dark:border-slate-800 dark:focus:border-teal-500 rounded-xl bg-transparent text-slate-800 dark:text-slate-100 outline-none"
                    id="seeker-skills-input"
                  />
                  <span className="text-[10px] text-slate-400 block">Separate skills with commas</span>
                </div>
              </>
            ) : (
              /* EMPLOYER SPECIFIC PROFILE SETUP */
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Business Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kavitha Catering Services"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border-2 border-slate-100 focus:border-teal-500 dark:border-slate-800 dark:focus:border-teal-500 rounded-xl bg-transparent text-slate-800 dark:text-slate-100 outline-none"
                    id="employer-bizname-input"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Business Type
                  </label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border-2 border-slate-100 focus:border-teal-500 dark:border-slate-800 dark:focus:border-teal-500 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
                    id="employer-biztype-input"
                  >
                    <option value="Catering & Events">Catering & Event Organizers</option>
                    <option value="Hotel & Restaurant">Hotel & Restaurant</option>
                    <option value="Local Retailer Shop">Local Retailer / Supermarket</option>
                    <option value="Logistics Store">Logistics / Packing Warehouse</option>
                    <option value="Printing Press">Printing press Offset press</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Business Ward Area
                  </label>
                  <select
                    value={businessArea}
                    onChange={(e) => setBusinessArea(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border-2 border-slate-100 focus:border-teal-500 dark:border-slate-800 dark:focus:border-teal-500 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 outline-none cursor-pointer"
                    id="employer-bizarea-input"
                  >
                    {CHENNAI_ZONES.map(z => (
                      <option key={z} value={z}>{z}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    WhatsApp Contact Number
                  </label>
                  <div className="flex border-2 border-slate-100 dark:border-slate-800 focus-within:border-teal-500 rounded-xl overflow-hidden bg-transparent">
                    <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/50 flex items-center border-r border-slate-100 dark:border-slate-800 text-sm font-semibold">
                      +91
                    </div>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="99401 91234"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, ''))}
                      className="flex-1 px-4 py-2 text-sm outline-none bg-transparent text-slate-800 dark:text-slate-100"
                      id="employer-whatsapp-input"
                    />
                  </div>
                </div>

                <div className="bg-emerald-50/50 dark:bg-slate-800/40 p-4 border border-emerald-100/30 dark:border-slate-800 rounded-2xl flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      Standard Business Verified Badge Pending
                    </h5>
                    <p className="text-[10px] text-slate-400 leading-snug">
                      We manually audit Business names or Shop Registration certificates within 24h. You can post now!
                    </p>
                  </div>
                </div>
              </>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full text-sm min-h-[44px]"
            >
              {t.completeProfile}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
};
