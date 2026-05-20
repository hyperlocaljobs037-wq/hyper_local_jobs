import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, Job, Application, Notification, Report, Role, JobCategory } from '../types';
import { INITIAL_JOBS, INTIAL_APPLICATIONS, INITIAL_NOTIFICATIONS, INITIAL_REPORTS } from '../data/mockData';

interface AppContextProps {
  language: 'en' | 'ta';
  setLanguage: (lang: 'en' | 'ta') => void;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
  applications: Application[];
  setApplications: React.Dispatch<React.SetStateAction<Application[]>>;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  reports: Report[];
  setReports: React.Dispatch<React.SetStateAction<Report[]>>;
  savedJobIds: string[];
  toggleSaveJob: (jobId: string) => void;
  
  // Navigation / View state
  currentView: string;
  setCurrentView: (view: string) => void;
  onboardingStep: number;
  setOnboardingStep: (step: number) => void;
  authPhone: string;
  setAuthPhone: (phone: string) => void;
  authOtpSent: boolean;
  setAuthOtpSent: (sent: boolean) => void;
  
  // Custom functions
  applyForJob: (jobId: string, note: string, selectedShift: string) => void;
  addJob: (job: Omit<Job, 'id' | 'employerId' | 'employerName' | 'isEmployerVerified' | 'postedTime' | 'postedTimestamp' | 'slotsRemaining' | 'ratingsCount' | 'employerRating'>) => void;
  updateApplicationStatus: (appId: string, status: ApplicationStatus) => void;
  addNotification: (title: string, body: string, type: 'match' | 'status' | 'urgent' | 'expiry' | 'digest' | 'applicant') => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial states from localStorage if available, else use real mockup starters
  const [language, setLanguage] = useState<'en' | 'ta'>(() => {
    return (localStorage.getItem('quickgig_lang') as 'en' | 'ta') || 'en';
  });
  
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('quickgig_dark') === 'true';
  });

  const [currentRole, setCurrentRole] = useState<Role>(() => {
    return (localStorage.getItem('quickgig_role') as Role) || 'seeker';
  });

  const [currentView, setCurrentView] = useState<string>(() => {
    return localStorage.getItem('quickgig_view') || 'onboarding';
  });

  const [onboardingStep, setOnboardingStep] = useState<number>(0);
  const [authPhone, setAuthPhone] = useState<string>('');
  const [authOtpSent, setAuthOtpSent] = useState<boolean>(false);

  // Set Jagan as default seeker if they log in
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const cached = localStorage.getItem('quickgig_user');
    if (cached) return JSON.parse(cached);
    return null;
  });

  const [jobs, setJobs] = useState<Job[]>(() => {
    const cached = localStorage.getItem('quickgig_jobs');
    return cached ? JSON.parse(cached) : INITIAL_JOBS;
  });

  const [applications, setApplications] = useState<Application[]>(() => {
    const cached = localStorage.getItem('quickgig_apps');
    return cached ? JSON.parse(cached) : INTIAL_APPLICATIONS;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const cached = localStorage.getItem('quickgig_notifs');
    return cached ? JSON.parse(cached) : INITIAL_NOTIFICATIONS;
  });

  const [reports, setReports] = useState<Report[]>(() => {
    const cached = localStorage.getItem('quickgig_reports');
    return cached ? JSON.parse(cached) : INITIAL_REPORTS;
  });

  const [savedJobIds, setSavedJobIds] = useState<string[]>(() => {
    const cached = localStorage.getItem('quickgig_saved');
    return cached ? JSON.parse(cached) : [];
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('quickgig_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('quickgig_dark', String(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('quickgig_role', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('quickgig_view', currentView);
  }, [currentView]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('quickgig_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('quickgig_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('quickgig_jobs', JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    localStorage.setItem('quickgig_apps', JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem('quickgig_notifs', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('quickgig_reports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem('quickgig_saved', JSON.stringify(savedJobIds));
  }, [savedJobIds]);

  const toggleSaveJob = (jobId: string) => {
    setSavedJobIds(prev => 
      prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
    );
  };

  const applyForJob = (jobId: string, note: string, selectedShift: string) => {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return;

    // Deduplicate applications
    if (applications.some(app => app.jobId === jobId)) return;

    const newApp: Application = {
      id: `app_${Date.now()}`,
      jobId,
      jobTitle: job.title,
      companyName: job.companyName,
      payAmount: job.payAmount,
      payType: job.payType,
      area: job.area,
      status: 'applied',
      appliedDate: new Date().toISOString().split('T')[0],
      noteToEmployer: note || undefined,
      selectedShift,
      employerWhatsApp: '+919840' + Math.floor(100000 + Math.random() * 900000)
    };

    setApplications(prev => [newApp, ...prev]);

    // Update remaining slots in jobs
    setJobs(prevJobs => 
      prevJobs.map(j => 
        j.id === jobId 
          ? { ...j, slotsRemaining: Math.max(0, j.slotsRemaining - 1) } 
          : j
      )
    );

    // Add notification
    addNotification(
      'Application Sent! ⚡',
      `You successfully applied for ${job.title} at ${job.companyName}.`,
      'status'
    );
  };

  const addJob = (newJobData: Omit<Job, 'id' | 'employerId' | 'employerName' | 'isEmployerVerified' | 'postedTime' | 'postedTimestamp' | 'slotsRemaining' | 'ratingsCount' | 'employerRating'>) => {
    const nextId = `job_${Date.now()}`;
    
    // Subbed AI Fraud score checker (Heuristic)
    let aiRisk = 12;
    if (newJobData.payAmount > 1200) aiRisk += 25; // outlier pay
    if (newJobData.description.length < 25) aiRisk += 15; // low detail
    if (newJobData.urgency) aiRisk += 10;

    const completeJob: Job = {
      ...newJobData,
      id: nextId,
      employerId: currentUser?.id || 'emp_user',
      employerName: currentUser?.businessName || 'Elite Local Merchant',
      isEmployerVerified: currentUser?.isVerified || false,
      postedTime: 'Just now',
      postedTimestamp: Date.now(),
      slotsRemaining: newJobData.slotsTotal,
      ratingsCount: 0,
      employerRating: 5.0,
      riskScore: aiRisk
    };

    setJobs(prev => [completeJob, ...prev]);

    // Send notification alert to seeker matching that category
    addNotification(
      'New Matching Job Posted! 📍',
      `A new '${newJobData.title}' gig paying ₹${newJobData.payAmount}/${newJobData.payType} was just posted in ${newJobData.area}!`,
      'match'
    );
  };

  const updateApplicationStatus = (appId: string, status: any) => {
    setApplications(prev => 
      prev.map(app => 
        app.id === appId ? { ...app, status } : app
      )
    );

    const app = applications.find(a => a.id === appId);
    if (app) {
      addNotification(
        `Application Updated! 🚨`,
        `Your application for '${app.jobTitle}' status is now ${status.toUpperCase()}.`,
        'status'
      );
    }
  };

  const addNotification = (title: string, body: string, type: 'match' | 'status' | 'urgent' | 'expiry' | 'digest' | 'applicant') => {
    const newNotif: Notification = {
      id: `notif_${Date.now()}`,
      title,
      body,
      timestamp: 'Just now',
      type,
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  return (
    <AppContext.Provider value={{
      language,
      setLanguage,
      isDarkMode,
      setIsDarkMode,
      currentRole,
      setCurrentRole,
      currentUser,
      setCurrentUser,
      jobs,
      setJobs,
      applications,
      setApplications,
      notifications,
      setNotifications,
      reports,
      setReports,
      savedJobIds,
      toggleSaveJob,
      currentView,
      setCurrentView,
      onboardingStep,
      setOnboardingStep,
      authPhone,
      setAuthPhone,
      authOtpSent,
      setAuthOtpSent,
      applyForJob,
      addJob,
      updateApplicationStatus,
      addNotification,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
};

export type ApplicationStatus = 'applied' | 'viewed' | 'shortlisted' | 'hired' | 'rejected';
