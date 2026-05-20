import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { Button, Card, EmptyState, Toast } from './Reusables';
import { Shield, Sparkles, Users, Database, FileX, BarChart2, CheckCircle2, AlertTriangle, Trash2, Edit3, Send, TrendingUp, Info } from 'lucide-react';
import { CHENNAI_ZONES } from '../data/mockData';
import { Job, Report } from '../types';

export const AdminDashboard: React.FC = () => {
  const {
    language,
    jobs,
    setJobs,
    applications,
    reports,
    setReports,
    addNotification
  } = useApp();

  const t = translations[language];

  // Admin sub-tabs state: 'overview' | 'users' | 'moderation' | 'funnels'
  const [adminTab, setAdminTab] = useState<'overview' | 'users' | 'moderation' | 'funnels'>('overview');

  // Search filter for users
  const [userSearchText, setUserSearchText] = useState('');
  
  // Reported elements state
  const [activeReports, setActiveReports] = useState<Report[]>(reports);

  // Toast signaler
  const [toastMsg, setToastMsg] = useState('');

  // 1. Calculations
  const revenueTotalToday = jobs.length * 199; // Assume average listing cost of ₹199
  const fraudWarningCount = jobs.filter(j => (j.riskScore || 0) > 40).length;

  const demoUsers = [
    { name: 'Jagan Nathan', role: 'seeker', area: 'Purasaiwakkam', phone: '9840212356', verified: true, joined: '2026-05-18' },
    { name: 'Murugan Thangavel', role: 'seeker', area: 'Ambattur', phone: '9740112344', verified: true, joined: '2026-05-15' },
    { name: 'Kavitha catering', role: 'employer', area: 'T. Nagar', phone: '9940191244', verified: true, joined: '2026-05-14' },
    { name: 'Saravana Bhavan Hub', role: 'employer', area: 'Mylapore', phone: '9840212345', verified: false, joined: '2026-05-19' },
    { name: 'Selvanathan P', role: 'seeker', area: 'Royapettah', phone: '9940255144', verified: false, joined: '2026-05-20' },
  ];

  const handleResolveReport = (reportId: string, status: 'resolved' | 'dismissed') => {
    setReports(prev =>
      prev.map(r => r.id === reportId ? { ...r, status } : r)
    );
    setToastMsg(`Moderation: Ticket status updated to ${status.toUpperCase()}`);
    addNotification('Report Moderated ⚖️', `Admin updated ticket ID ${reportId} to resolved.`, 'digest');
  };

  const handleSuspendUser = (userName: string) => {
    setToastMsg(`User safety ban issued for ${userName}`);
    addNotification('User Restricted 🚫', `Account of ${userName} was placed under standard evaluation hold.`, 'digest');
  };

  const handleDeleteJob = (jobId: string) => {
    setJobs(prev => prev.filter(j => j.id !== jobId));
    setToastMsg('Listing removed from public boards');
    addNotification('Moderation action alert! 🚨', 'A flag trigger job item was removed by admin.', 'digest');
  };

  return (
    <div className="space-y-6 text-left" id="admin-root">
      {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg('')} />}

      {/* ADMIN UPPER HEADING SECTION */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 space-y-4 shadow-xl select-none relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-teal-500/10 rounded-full blur-xl animate-pulse" />
        
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <span className="text-[10px] text-teal-400 font-extrabold uppercase bg-teal-500/20 px-3 py-1 rounded-full border border-teal-500/20">
              Web System Dashboard v2.0
            </span>
            <h2 className="text-xl font-black mt-2">
              Chennai District Control Tower
            </h2>
          </div>
          <Shield className="w-8 h-8 text-teal-400" />
        </div>

        {/* Dynamic sub navigation tabs */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
          {[
            { id: 'overview', label: 'Monitor' },
            { id: 'users', label: 'User Ledger' },
            { id: 'moderation', label: 'Mod Queue' },
            { id: 'funnels', label: 'Funnels & Heat' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id as any)}
              className={`py-1.5 px-3 rounded-lg text-xs font-black transition-all cursor-pointer ${adminTab === tab.id ? 'bg-teal-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ==================== SCREEN 1: MONITOR OVERVIEW ==================== */}
      {adminTab === 'overview' && (
        <div className="space-y-6 animate-fadeIn" id="overview-view">
          {/* Stats count strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="flex flex-col items-start gap-1 justify-center p-4 shadow-inner">
              <Users className="w-5 h-5 text-indigo-500 animate-pulse" />
              <span className="text-[10px] uppercase font-bold text-slate-400 mt-1">Daily Registrees</span>
              <strong className="text-lg font-black text-slate-800 dark:text-slate-100">80 active</strong>
            </Card>

            <Card className="flex flex-col items-start gap-1 justify-center p-4">
              <Database className="w-5 h-5 text-teal-600 animate-pulse" />
              <span className="text-[10px] uppercase font-bold text-slate-400 mt-1">Live Gigs</span>
              <strong className="text-lg font-black text-slate-800 dark:text-slate-105">{jobs.length} items</strong>
            </Card>

            <Card className="flex flex-col items-start gap-1 justify-center p-4">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              <span className="text-[10px] uppercase font-bold text-slate-400 mt-1">Daily Inflow Est</span>
              <strong className="text-lg font-black text-slate-800 dark:text-slate-105">₹{revenueTotalToday}</strong>
            </Card>

            <Card className="flex flex-col items-start gap-1 justify-center p-4 border-l-2 border-l-rose-500">
              <AlertTriangle className="w-5 h-5 text-rose-500 animate-bounce" />
              <span className="text-[10px] uppercase font-bold text-slate-400 mt-1">AI Flag Holds</span>
              <strong className="text-lg font-black text-slate-800 dark:text-slate-105">{fraudWarningCount} jobs</strong>
            </Card>
          </div>

          {/* DYNAMIC PURE SVG CHARTS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Chart 1: SVG LINE FOR REGISTREES */}
            <Card className="p-4 space-y-2 text-left">
              <h4 className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5 select-none">
                <BarChart2 className="w-4 h-4 text-indigo-505" />
                <span>Daily Signups (Last 5 Days)</span>
              </h4>
              <div className="h-32 w-full mt-2 relative">
                {/* SVG Line representation */}
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="20" x2="100" y2="20" stroke="#f1f5f9" strokeWidth="0.5" />
                  <line x1="0" y1="50" x2="100" y2="50" stroke="#f1f5f9" strokeWidth="0.5" />
                  <line x1="0" y1="80" x2="100" y2="80" stroke="#f1f5f9" strokeWidth="0.5" />
                  
                  {/* Trend Path */}
                  <path
                    d="M 10 90 L 30 75 L 50 45 L 70 30 L 90 10"
                    fill="none"
                    stroke="#4338ca"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Hotspots */}
                  <circle cx="10" cy="90" r="3" fill="#4338ca" />
                  <circle cx="30" cy="75" r="3" fill="#4338ca" />
                  <circle cx="50" cy="45" r="3" fill="#4338ca" />
                  <circle cx="70" cy="30" r="3" fill="#4338ca" />
                  <circle cx="90" cy="10" r="4.5" fill="#10b981" />
                </svg>
              </div>
              <div className="flex justify-between text-[9px] text-slate-405 px-1 uppercase font-bold">
                <span>May 16</span>
                <span>May 17</span>
                <span>May 18</span>
                <span>May 19</span>
                <span>Today</span>
              </div>
            </Card>

            {/* Chart 2: SVG DONUT FOR CATEGORIES */}
            <Card className="p-4 space-y-2 text-left">
              <h4 className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5 select-none">
                <BarChart2 className="w-4 h-4 text-teal-505" />
                <span>Gigs by Category breakdown</span>
              </h4>
              <div className="flex items-center gap-4 py-2">
                {/* SVG Donut */}
                <div className="w-24 h-24 relative flex-shrink-0">
                  <svg className="w-full h-full rotate-[-95deg]" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="4" />
                    {/* Events: 45% */}
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#0d9488" strokeWidth="4" strokeDasharray="45 55" strokeDashoffset="0" />
                    {/* Logistics: 30% */}
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#2563eb" strokeWidth="4" strokeDasharray="30 70" strokeDashoffset="-45" />
                    {/* Others: 25% */}
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#eab308" strokeWidth="4" strokeDasharray="25 75" strokeDashoffset="-75" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center font-bold text-xs">
                    <span>{jobs.length}</span>
                    <span className="text-[8px] uppercase tracking-wider text-slate-400">Total</span>
                  </div>
                </div>
                {/* Legend list */}
                <div className="text-[10px] space-y-1 block leading-normal select-none">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-teal-605 rounded-full" />
                    <span className="font-semibold text-slate-700 dark:text-slate-350">Events & Catering (45%)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                    <span className="font-semibold text-slate-700 dark:text-slate-350">Logistics & Load (30%)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
                    <span className="font-semibold text-slate-700 dark:text-slate-350">Retail / Office (25%)</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Chart 3: SVG BAR CHART FOR REVENUE TREND */}
            <Card className="p-4 space-y-2 text-left">
              <h4 className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5 select-none">
                <BarChart2 className="w-4 h-4 text-emerald-505" />
                <span>Simulated Razorpay revenues</span>
              </h4>
              <div className="h-32 w-full mt-2 flex items-end justify-between px-2">
                {[
                  { lbl: 'Mon', h: '30%', clr: 'bg-indigo-300' },
                  { lbl: 'Tue', h: '45%', clr: 'bg-indigo-300' },
                  { lbl: 'Wed', h: '75%', clr: 'bg-indigo-500' },
                  { lbl: 'Thu', h: '60%', clr: 'bg-indigo-300' },
                  { lbl: 'Fri', h: '90%', clr: 'bg-teal-500 animate-pulse' }
                ].map((bar, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 w-8">
                    <div className={`w-4 rounded-t-sm ${bar.clr} transition-all duration-700`} style={{ height: bar.h }} />
                    <span className="text-[9px] uppercase font-bold text-slate-400">{bar.lbl}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* ACTIVE DISPATCH FEED */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-400 block px-1">
              Safety Live dispatch alert feeds
            </h4>

            <div className="space-y-3">
              {reports.map(rep => (
                <Card key={rep.id} className="relative text-left border-l-4 border-l-amber-500 p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                        PENDING AUDIT {rep.type.toUpperCase()}
                      </span>
                      <h4 className="font-bold text-slate-800 dark:text-slate-150 text-sm mt-1.5 leading-tight">
                        Flagged listing: {rep.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">{rep.reason}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">Reported by candidate {rep.reportedBy} • {rep.timestamp}</span>
                    </div>

                    <div className="flex gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleResolveReport(rep.id, 'dismissed')}
                        className="text-[10px] min-h-[32px] px-2"
                      >
                        Dismiss
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          handleResolveReport(rep.id, 'resolved');
                          handleDeleteJob(rep.reportedId);
                        }}
                        className="text-[10px] min-h-[32px] px-2"
                      >
                        Take Down
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== SCREEN 2: USER MANAGEMENT LEDGER ==================== */}
      {adminTab === 'users' && (
        <div className="space-y-4 animate-fadeIn" id="users-ledger-view">
          <div className="flex flex-col gap-2.5">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100 px-1">
              User Moderation Table
            </h3>
            
            <input
              type="text"
              placeholder="Search users by name, phone prefix..."
              value={userSearchText}
              onChange={(e) => setUserSearchText(e.target.value)}
              className="w-full text-xs p-3 border-2 border-slate-100 dark:border-slate-850 rounded-xl outline-none bg-transparent"
              id="admin-search-users"
            />
          </div>

          <div className="overflow-x-auto border border-slate-100 dark:border-slate-850 rounded-2xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/50 dark:bg-slate-900 border-b border-slate-100">
                <tr className="uppercase font-extrabold text-slate-500 tracking-wider">
                  <th className="p-3">User info</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Active Area</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {demoUsers
                  .filter(u => u.name.toLowerCase().includes(userSearchText.toLowerCase()) || u.phone.includes(userSearchText))
                  .map((usr, i) => (
                    <tr key={i} className="hover:bg-slate-50/50">
                      <td className="p-3">
                        <div className="font-extrabold text-slate-800 dark:text-slate-100">{usr.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">+91 {usr.phone}</div>
                        <div className="text-[9px] text-slate-400">Joined: {usr.joined}</div>
                      </td>
                      <td className="p-3 uppercase">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${usr.role === 'seeker' ? 'bg-indigo-50 text-indigo-700' : 'bg-purple-50 text-purple-700'}`}>
                          {usr.role}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-slate-600 dark:text-slate-400">{usr.area}</td>
                      <td className="p-3 flex gap-1 items-center">
                        <button
                          onClick={() => handleSuspendUser(usr.name)}
                          className="px-2.5 py-1 text-[9px] bg-red-50 hover:bg-red-100 text-red-650 font-bold rounded cursor-pointer"
                        >
                          Restrict
                        </button>
                        <button
                          onClick={() => {
                            setToastMsg(`Bypassed premium verification check badge for ${usr.name}`);
                            addNotification('Manual verification check approved ✅', `Admin approved manual certificate verification for ${usr.name}`, 'digest');
                          }}
                          className="px-2.5 py-1 text-[9px] bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold rounded cursor-pointer"
                        >
                          Verify✓
                        </button>
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== SCREEN 3: MODERATION QUEUE ==================== */}
      {adminTab === 'moderation' && (
        <div className="space-y-4 animate-fadeIn" id="moderation-queue-view">
          <h3 className="text-base font-black text-slate-800 dark:text-slate-100 px-1">
            Job Moderation Queue (AI Fraud score review)
          </h3>

          <div className="space-y-3.5">
            {jobs.map(job => {
              const risk = job.riskScore || 0;
              const isUrgentActionNeeded = risk > 50;
              return (
                <Card key={job.id} className="text-left relative overflow-hidden border-r-4 border-r-rose-500">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-xs text-slate-400">{job.companyName}</span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${risk > 40 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-500'}`}>
                          AI RISK INDEX: {risk}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-800 dark:text-slate-105 text-sm md:text-base mt-1">
                        {job.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">{job.description}</p>
                      <span className="text-[10px] text-slate-400 block mt-1.5">Chennai Post Ward: {job.area} • Budget payload: ₹{job.payAmount} / {job.payType}</span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setJobs(prev => prev.map(j => j.id === job.id ? { ...j, riskScore: 5 } : j));
                          setToastMsg('Listing approved successfully! Standard lock lifted ✅');
                          addNotification('Cleared AI risk trigger hold ✅', `Cleared manually approved risk parameters for job ${job.title}`, 'digest');
                        }}
                        className="text-[10px] min-h-[32px] px-2.5 bg-emerald-50 text-emerald-800"
                      >
                        Approve listing
                      </Button>
                      
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteJob(job.id)}
                        className="text-[10px] min-h-[32px] px-2.5"
                      >
                        De-list item
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== SCREEN 4: FUNNELS & HEATMAP ==================== */}
      {adminTab === 'funnels' && (
        <div className="space-y-6 animate-fadeIn" id="funnels-heatmap-view">
          <div className="space-y-1">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100 px-1">
              Chennai Ward density heat counts
            </h3>
            <p className="text-xs text-slate-400">Heat calculations based on current active employers & jobs posted.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { id: 'T. Nagar', score: 8, intensity: 'bg-rose-500 text-white' },
              { id: 'Ambattur', score: 6, intensity: 'bg-rose-400 text-white' },
              { id: 'Mylapore', score: 4, intensity: 'bg-amber-300 text-slate-800' },
              { id: 'Purasaiwakkam', score: 5, intensity: 'bg-rose-300 text-slate-800' },
              { id: 'Adyar', score: 3, intensity: 'bg-amber-200 text-slate-800' },
              { id: 'Guindy', score: 2, intensity: 'bg-teal-100 text-slate-800' },
              { id: 'Velachery', score: 4, intensity: 'bg-amber-300 text-slate-800' },
              { id: 'Tambaram', score: 1, intensity: 'bg-teal-50 text-slate-800' }
            ].map(zone => (
              <div key={zone.id} className={`p-4 rounded-xl flex flex-col items-center justify-center text-center ${zone.intensity} font-bold select-none`}>
                <span className="text-xs uppercase">{zone.id}</span>
                <span className="text-base font-black mt-1">{zone.score} Gigs active</span>
              </div>
            ))}
          </div>

          {/* Business acquisition funnel report */}
          <Card className="p-4 space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-indigo-505" />
              <span>Job seeker signup to hire full Funnel</span>
            </h4>
            
            <div className="space-y-3 text-xs leading-none">
              {[
                { label: '1. App Installs via Whatsapp shares', count: '100% (520)', width: 'w-full', bg: 'bg-indigo-600' },
                { label: '2. Profile setup submitted with OTP PIN', count: '78% (405)', width: 'w-[78%]', bg: 'bg-indigo-500' },
                { label: '3. At least 1 Job application lodging', count: '55% (286)', width: 'w-[55%]', bg: 'bg-indigo-400' },
                { label: '4. Selected Shortlisted or Hired', count: '34% (176)', width: 'w-[34%]', bg: 'bg-teal-500 animate-pulse' }
              ].map((row, i) => (
                <div key={i} className="space-y-1 block text-left">
                  <div className="flex justify-between font-bold text-slate-700 dark:text-slate-355 text-[11px] mb-1">
                    <span>{row.label}</span>
                    <span>{row.count}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-6.5 rounded-lg overflow-hidden flex items-center text-[10px] font-bold text-white relative">
                    <div className={`${row.bg} ${row.width} h-full transition-all duration-1000`} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
