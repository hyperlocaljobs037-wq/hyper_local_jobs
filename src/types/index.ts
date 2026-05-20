export type Role = 'seeker' | 'employer' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  role: Role;
  photoUrl?: string;
  
  // Seeker fields
  preferredArea?: string;
  availability?: {
    morning: boolean;
    evening: boolean;
    night: boolean;
    weekend: boolean;
  };
  categories?: string[];
  isStudent?: boolean;
  collegeName?: string;
  skills?: string[];
  trustScore?: number; // 1-5 scale
  
  // Employer fields
  businessName?: string;
  businessType?: string;
  businessArea?: string;
  isVerified?: boolean;
  whatsappNumber?: string;
}

export type JobCategory =
  | 'delivery'
  | 'retail'
  | 'events'
  | 'data-entry'
  | 'kitchen'
  | 'logistics'
  | 'security'
  | 'printing';

export interface Job {
  id: string;
  employerId: string;
  employerName: string;
  employerLogoUrl?: string;
  isEmployerVerified: boolean;
  title: string;
  companyName: string;
  category: JobCategory;
  area: string; // Chennai zone (Purasaiwakkam, Ambattur, T. Nagar, etc.)
  distance: number; // km
  payAmount: number;
  payType: 'daily' | 'weekly' | 'monthly';
  shiftTiming: string; // e.g., "6 PM - 10 PM"
  shiftType: 'morning' | 'evening' | 'night' | 'weekend';
  urgency: boolean; // whether posted within past 3 hrs
  slotsTotal: number;
  slotsRemaining: number;
  postedTime: string; // human-readable, e.g., "2h ago"
  postedTimestamp: number; // ms elapsed or unix
  requirements: string[];
  description: string;
  whatToBring: string[];
  duration: string; // e.g., "1 Day", "3 Days", "Ongoing"
  payOnSameDay: boolean; // highlighted trust badge
  ratingsCount: number;
  employerRating: number;
  riskScore?: number; // AI Fraud feature 0-100
}

export type ApplicationStatus = 'applied' | 'viewed' | 'shortlisted' | 'hired' | 'rejected';

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  payAmount: number;
  payType: 'daily' | 'weekly' | 'monthly';
  area: string;
  status: ApplicationStatus;
  appliedDate: string;
  noteToEmployer?: string;
  selectedShift?: string;
  employerWhatsApp?: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'match' | 'status' | 'urgent' | 'expiry' | 'digest' | 'applicant';
  read: boolean;
}

export interface WorkerReview {
  id: string;
  workerName: string;
  rating: number; // 1-5 stars
  tags: ('Punctual' | 'Hard Working' | 'No Show' | 'Will Rehire')[];
  reviewText?: string;
  date: string;
}

export interface Report {
  id: string;
  type: 'job' | 'employer' | 'seeker';
  reportedId: string;
  title: string;
  reason: string;
  reportedBy: string;
  status: 'pending' | 'resolved' | 'dismissed';
  timestamp: string;
}
