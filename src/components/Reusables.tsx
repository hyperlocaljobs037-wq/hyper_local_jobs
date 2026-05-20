import React, { useEffect } from 'react';
import { Heart, Landmark, CheckCircle2, Clock, MapPin, Sparkles, Send, Eye, X } from 'lucide-react';
import { Job, JobCategory } from '../types';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { motion, AnimatePresence } from 'motion/react';

// Custom Button
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'whatsapp' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyle = "inline-flex items-center justify-center font-semibold rounded-xl transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none min-h-[44px]";
  
  const variants = {
    primary: "bg-teal-600 dark:bg-teal-500 hover:bg-teal-700 dark:hover:bg-teal-600 text-white shadow-md shadow-teal-600/10",
    secondary: "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100",
    whatsapp: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/10",
    danger: "bg-rose-600 hover:bg-rose-700 text-white",
    outline: "border-2 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 bg-transparent"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : null}
      {children}
    </button>
  );
};

// Reusable Card wrapper
export const Card: React.FC<{ children: React.ReactNode; id?: string; className?: string; onClick?: () => void }> = ({
  children,
  id,
  className = '',
  onClick
}) => {
  return (
    <div
      id={id}
      onClick={onClick}
      className={`bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow ${onClick ? 'cursor-pointer active:bg-slate-50 dark:active:bg-slate-800' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

// Seeker Job Card
export const JobCard: React.FC<{
  job: Job;
  onSelect: (job: Job) => void;
  onApplyClick: (event: React.MouseEvent, job: Job) => void;
}> = ({ job, onSelect, onApplyClick }) => {
  const { language, savedJobIds, toggleSaveJob } = useApp();
  const t = translations[language];
  const isSaved = savedJobIds.includes(job.id);

  const getCategoryEmoji = (cat: JobCategory) => {
    switch (cat) {
      case 'delivery': return '🏍️';
      case 'retail': return '🏬';
      case 'events': return '🎉';
      case 'data-entry': return '💻';
      case 'kitchen': return '🍳';
      case 'logistics': return '📦';
      case 'security': return '🛡️';
      case 'printing': return '🖨️';
      default: return '💼';
    }
  };

  return (
    <Card
      onClick={() => onSelect(job)}
      className="relative flex flex-col justify-between hover:border-teal-500/30 transition-all duration-300 dark:hover:border-teal-500/40"
    >
      {/* Target ID for tracking/editing */}
      <span className="hidden" id={`job-meta-${job.id}`} />

      <div>
        {/* Top Header */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center text-xl shadow-inner font-bold">
              {getCategoryEmoji(job.category)}
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="font-semibold text-xs text-slate-500 dark:text-slate-400 max-w-[120px] truncate">
                  {job.companyName}
                </span>
                {job.isEmployerVerified && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 fill-teal-100 dark:fill-teal-950" />
                )}
              </div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm md:text-base leading-snug line-clamp-1">
                {job.title}
              </h4>
            </div>
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleSaveJob(job.id);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 active:scale-95 transition-colors focus:outline-none"
            title="Save Job"
          >
            <Heart className={`w-5 h-5 transition-transform ${isSaved ? 'fill-rose-500 text-rose-500 scale-110' : ''}`} />
          </button>
        </div>

        {/* Location & Distance & Shift Timing */}
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="inline-flex items-center text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
            <MapPin className="w-3 h-3 text-slate-400 mr-1" />
            {job.area} ({job.distance}km)
          </span>
          <span className="inline-flex items-center text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
            <Clock className="w-3 h-3 text-slate-400 mr-1" />
            {job.shiftTiming}
          </span>
          
          {/* Urgency Badge */}
          {job.urgency && (
            <span className="inline-flex items-center text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-2 py-0.5 rounded-lg border border-red-100 dark:border-red-950">
              URGENT ⚡
            </span>
          )}
        </div>

        {/* Description Snippet */}
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2 leading-relaxed">
          {job.description}
        </p>

        {/* AI Trust match explanation stubbed */}
        <div className="mb-4 bg-teal-50/50 dark:bg-slate-800/40 border border-teal-100/30 dark:border-slate-800 p-2 rounded-lg flex items-center gap-1.5 text-[11px] text-teal-800 dark:text-teal-300">
          <Sparkles className="w-3 h-3 text-teal-500 flex-shrink-0" />
          <span className="truncate"><strong>AI Smart Match:</strong> Match score 98% • Good pay distance</span>
        </div>
      </div>

      {/* Pay and CTA section */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-1 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-slate-500">
            {t.payoutType}
          </span>
          <span className="text-base font-extrabold text-teal-600 dark:text-teal-400">
            ₹{job.payAmount}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400 uppercase">
              {' '}/ {job.payType === 'daily' ? 'day' : job.payType}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Slots counter */}
          <span className="text-[11px] text-orange-600 dark:text-orange-400 font-semibold bg-orange-50 dark:bg-orange-950/30 px-2 py-1 rounded-lg">
            {t.slotsRemaining.replace('{count}', String(job.slotsRemaining || 1))}
          </span>

          <Button
            variant="whatsapp"
            size="sm"
            onClick={(e) => onApplyClick(e, job)}
          >
            {t.quickApply}
          </Button>
        </div>
      </div>
    </Card>
  );
};

// Floating Bottom Sheet Utility
interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50 transition-opacity"
          />
          
          {/* Drag sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-t-3xl shadow-2xl z-50 flex flex-col max-h-[85vh] outline-none"
          >
            {/* Grab handle */}
            <div className="flex justify-center py-3">
              <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full" />
            </div>

            {/* Title */}
            <div className="px-4 pb-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg">
                {title}
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="overflow-y-auto p-4 pb-8">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Skeleton Card loader
export const SkeletonCard: React.FC = () => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 shadow-sm animate-pulse space-y-4">
      <div className="flex gap-3">
        <div className="w-10 h-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="space-y-2 flex-1">
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
      </div>
      <div className="flex justify-between items-center pt-2 border-t border-slate-50 dark:border-slate-800">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/4" />
      </div>
    </div>
  );
};

// Global Floating Toast
interface ToastProps {
  message: string;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-slate-900 text-white dark:bg-white dark:text-slate-950 px-4 py-3 rounded-xl shadow-2xl font-semibold text-sm z-50 flex items-center gap-2 animate-bounce">
      <Sparkles className="w-4 h-4 text-teal-400" />
      <span>{message}</span>
    </div>
  );
};

// Empty State message
interface EmptyStateProps {
  title: string;
  desc: string;
  ctaText?: string;
  onCtaClick?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, desc, ctaText, onCtaClick }) => {
  return (
    <div className="py-12 px-4 flex flex-col items-center text-center">
      <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-center text-2xl mb-4">
        📂
      </div>
      <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1">
        {title}
      </h4>
      <p className="text-xs text-slate-400 dark:text-slate-500 max-w-[280px] mb-4">
        {desc}
      </p>
      {ctaText && onCtaClick && (
        <Button variant="primary" size="sm" onClick={onCtaClick}>
          {ctaText}
        </Button>
      )}
    </div>
  );
};
