import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Landmark, TrendingUp, DollarSign, Star, Sparkles, MessageSquare, Briefcase, Power, CheckCircle, ShieldAlert, Send, Eye, RefreshCw, X, Image as ImageIcon } from 'lucide-react';

interface WorkerDashboardViewProps {
  worker: any;
  onRefreshWorker: (updatedWorker: any) => void;
}

export default function WorkerDashboardView({ worker, onRefreshWorker }: WorkerDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<'jobs' | 'analytics' | 'settings'>('jobs');
  const [bookings, setBookings] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  // Chat coordination state
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');

  // Status progression and completion photo states
  const [showCompletionDialog, setShowCompletionDialog] = useState<any | null>(null);
  const [actualCost, setActualCost] = useState('');
  const [completedPhoto, setCompletedPhoto] = useState('');

  // Review reply state
  const [replyingReview, setReplyingReview] = useState<any | null>(null);
  const [reviewReplyText, setReviewReplyText] = useState('');

  const fetchJobs = async () => {
    setLoadingJobs(true);
    try {
      // Fetch bookings bound to this worker or pending matching their category
      const response = await fetch('/api/bookings');
      const data = await response.json();
      if (response.ok) {
        setBookings(data.filter((b: any) => b.workerId === worker.id));
        setLeads(data.filter((b: any) => b.status === 'PENDING_ACCEPTANCE' && b.category.toLowerCase() === worker.category.toLowerCase()));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingJobs(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [worker]);

  // Handle active messaging polling
  useEffect(() => {
    let interval: any;
    if (selectedChat) {
      const fetchChat = async () => {
        try {
          const res = await fetch(`/api/messages/${selectedChat.id}`);
          const data = await res.json();
          if (res.ok) setChatMessages(data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchChat();
      interval = setInterval(fetchChat, 4000);
    }
    return () => clearInterval(interval);
  }, [selectedChat]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedChat) return;

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: selectedChat.id,
          senderType: 'worker',
          text: chatInput
        })
      });
      const data = await response.json();
      if (response.ok) {
        setChatMessages(prev => [...prev, data.message]);
        setChatInput('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleAvailability = async () => {
    const nextState = !worker.isAvailable;
    try {
      const response = await fetch(`/api/workers/${worker.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: nextState })
      });
      const data = await response.json();
      if (response.ok) {
        onRefreshWorker(data.worker);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAcceptLead = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'WORKER_ACCEPTED',
          workerId: worker.id,
          workerName: worker.name
        })
      });
      if (response.ok) {
        fetchJobs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProgressStatus = async (bookingId: string, nextStatus: string) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (response.ok) {
        fetchJobs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitCompletion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showCompletionDialog || !actualCost) return;

    const totalAmt = parseFloat(actualCost) + (showCompletionDialog.emergencyFee || 0);

    try {
      const response = await fetch(`/api/bookings/${showCompletionDialog.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'SERVICE_COMPLETED',
          amount: totalAmt,
          completedPhotoUrl: completedPhoto || 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600'
        })
      });
      if (response.ok) {
        setShowCompletionDialog(null);
        setActualCost('');
        setCompletedPhoto('');
        fetchJobs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReviewReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyingReview || !reviewReplyText) return;

    try {
      const response = await fetch(`/api/bookings/${replyingReview.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewReply: reviewReplyText
        })
      });
      if (response.ok) {
        setReplyingReview(null);
        setReviewReplyText('');
        fetchJobs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8" id="worker-dashboard">
      {/* Sidebar profile overview & status control */}
      <div className="lg:col-span-1 space-y-4">
        {worker.status === 'PENDING' ? (
          <div className="p-5 rounded-2xl bg-slate-950 border border-amber-900/40 text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto animate-pulse" />
            <div>
              <h3 className="font-bold text-sm text-amber-400 font-display">Approval Pending</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Your application is currently being reviewed by the administration. You will receive active lead notifications as soon as approved!
              </p>
            </div>
          </div>
        ) : worker.status === 'SUSPENDED' ? (
          <div className="p-5 rounded-2xl bg-slate-950 border border-red-900/40 text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-red-500 mx-auto" />
            <div>
              <h3 className="font-bold text-sm text-red-400 font-display">Account Suspended</h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Your partner profile is suspended. Please contact customer support.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-[#09090b] border border-neutral-900 space-y-4">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center mx-auto text-white text-lg font-black font-display uppercase shadow-lg shadow-indigo-900/25">
                {worker.name[0]}
              </div>
              <div>
                <h3 className="font-black text-sm text-white font-display uppercase tracking-tight">{worker.name}</h3>
                <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block mt-0.5">{worker.category} Specialist</span>
                <span className="text-[10px] text-neutral-500 font-mono block mt-0.5">{worker.storeName}</span>
              </div>
            </div>

            {/* Toggle Availability */}
            <div className="p-3 bg-black border border-neutral-900 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black text-neutral-500 block uppercase tracking-wider">Partner Status</span>
                <span className={`text-[11px] font-black uppercase tracking-wide ${worker.isAvailable ? 'text-emerald-400' : 'text-neutral-500'}`}>
                  {worker.isAvailable ? 'Online (Active)' : 'Offline (Paused)'}
                </span>
              </div>
              <button
                onClick={handleToggleAvailability}
                className={`p-2 rounded-lg transition-all border ${
                  worker.isAvailable
                    ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-500 hover:text-white'
                }`}
                title="Toggle Availability"
              >
                <Power className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Menu tabs */}
        <div className="flex flex-col gap-1.5 p-1.5 bg-black rounded-2xl border border-neutral-900">
          <button
            onClick={() => setActiveTab('jobs')}
            className={`w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 ${
              activeTab === 'jobs' ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10' : 'text-neutral-500 hover:text-white'
            }`}
          >
            <Briefcase className="w-4 h-4 shrink-0" />
            Job Board & Leads ({leads.length + bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 ${
              activeTab === 'analytics' ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10' : 'text-neutral-500 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            Partner Analytics
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 ${
              activeTab === 'settings' ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10' : 'text-neutral-500 hover:text-white'
            }`}
          >
            <Landmark className="w-4 h-4 shrink-0" />
            Bank & Areas
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="lg:col-span-3 space-y-6">
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            {/* Lead board section */}
            {worker.status === 'APPROVED' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-sm font-bold font-display text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-400" />
                      Incoming Virar Service Leads ({leads.length})
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5">Accept leads to claim jobs in your area</p>
                  </div>
                  <button
                    onClick={fetchJobs}
                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {leads.map((lead) => (
                    <div key={lead.id} className="p-4.5 rounded-2xl border border-blue-900/30 bg-blue-950/5 space-y-3 relative overflow-hidden flex flex-col justify-between">
                      {lead.emergencyOption !== 'NONE' && (
                        <span className="absolute top-0 right-0 px-2 py-0.5 bg-orange-600 text-white text-[8px] font-bold uppercase tracking-wider rounded-bl-lg">
                          🚨 Emergency ({lead.emergencyOption})
                        </span>
                      )}
                      
                      <div className="space-y-1">
                        <span className="text-[10px] text-blue-400 font-semibold block">{lead.category} Requested</span>
                        <p className="text-[11px] text-slate-400 line-clamp-3 italic">"{lead.problemDescription}"</p>
                      </div>

                      <div className="text-[10px] text-slate-500 border-t border-slate-900 pt-2 space-y-1">
                        <div>📍 <span className="text-slate-300">{lead.address.split(',')[1] || lead.address}</span></div>
                        <div>📅 {lead.date} • 🕒 {lead.time}</div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAcceptLead(lead.id)}
                        className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
                      >
                        Accept Service Lead
                      </button>
                    </div>
                  ))}
                  {leads.length === 0 && (
                    <p className="col-span-full text-center py-6 text-slate-500 text-xs italic bg-slate-950 border border-slate-900 rounded-xl">
                      No active unclaimed leads found for your skill set. Keep your status online!
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Claimed/Active jobs section */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold font-display text-slate-300 uppercase tracking-wider">Claimed / Ongoing Jobs ({bookings.length})</h2>
              
              {bookings.map((booking) => (
                <div key={booking.id} className="p-5 rounded-2xl border border-slate-800 bg-slate-950/40 space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-900 text-xs">
                    <div>
                      <strong className="text-white block font-display">Client: {booking.customerName}</strong>
                      <span className="text-[10px] text-slate-500 font-mono">ID: {booking.id} • Scheduled {booking.date} @ {booking.time}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedChat(booking)}
                        className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-[10px] font-medium flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                        Chat
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 space-y-2">
                    <div>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Customer Complaint</span>
                      <p className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-900/60 mt-1 leading-relaxed italic">"{booking.problemDescription}"</p>
                    </div>
                    <div className="flex justify-between border-t border-slate-900 pt-2.5">
                      <span>📍 <strong className="text-slate-300">{booking.address}</strong></span>
                      <span>📞 <strong className="text-slate-300">{booking.customerPhone}</strong></span>
                    </div>
                  </div>

                  {/* Status Progression buttons for worker */}
                  {booking.status !== 'COMPLETED' && booking.status !== 'REJECTED' && (
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-900 flex flex-wrap gap-2 items-center justify-between">
                      <span className="text-[10px] text-slate-500">JOB STAGE CONTROL:</span>
                      
                      <div className="flex gap-2">
                        {booking.status === 'WORKER_ACCEPTED' && (
                          <button
                            type="button"
                            onClick={() => handleProgressStatus(booking.id, 'WORKER_TRAVELLING')}
                            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-[10.5px] font-bold rounded-lg"
                          >
                            🚙 Start Travelling
                          </button>
                        )}
                        {booking.status === 'WORKER_TRAVELLING' && (
                          <button
                            type="button"
                            onClick={() => handleProgressStatus(booking.id, 'WORKER_ARRIVED')}
                            className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-[10.5px] font-bold rounded-lg animate-pulse"
                          >
                            🏡 Mark Arrived
                          </button>
                        )}
                        {booking.status === 'WORKER_ARRIVED' && (
                          <button
                            type="button"
                            onClick={() => handleProgressStatus(booking.id, 'SERVICE_STARTED')}
                            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-[10.5px] font-bold rounded-lg"
                          >
                            🔧 Begin Repair Work
                          </button>
                        )}
                        {booking.status === 'SERVICE_STARTED' && (
                          <button
                            type="button"
                            onClick={() => setShowCompletionDialog(booking)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10.5px] font-bold rounded-lg shadow-md"
                          >
                            ✔️ Complete Job & generate QR
                          </button>
                        )}
                        {booking.status === 'SERVICE_COMPLETED' && (
                          <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                            🕒 Awaiting scan completion...
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Review feedback inside worker dashboard */}
                  {booking.status === 'COMPLETED' && booking.rating && (
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-900/60 text-xs">
                      <div className="flex justify-between items-center mb-1">
                        <div className="flex items-center gap-1 text-[11px]">
                          <strong>Customer rating:</strong>
                          <div className="flex items-center gap-0.5">
                            {[...Array(booking.rating)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                            ))}
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-500">Reviewed {new Date(booking.reviewDate).toLocaleDateString()}</span>
                      </div>
                      <p className="italic text-slate-300">"{booking.reviewText}"</p>
                      
                      {booking.reviewReply ? (
                        <div className="p-2 rounded bg-slate-900 border border-slate-850 text-slate-400 mt-2 text-[10px]">
                          <strong className="text-blue-400 block text-[9px]">YOUR REPLY:</strong>
                          "{booking.reviewReply}"
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReplyingReview(booking)}
                          className="text-[10px] text-blue-400 hover:underline mt-2 font-medium"
                        >
                          💬 Send reply to customer
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {bookings.length === 0 && (
                <p className="text-center py-6 text-slate-500 text-xs bg-slate-950 border border-slate-900 rounded-xl">
                  You have not accepted/claimed any jobs yet. Check the leads board!
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-6">
            <div>
              <h2 className="text-base font-bold font-display text-white">Earnings & Analytics Overview</h2>
              <p className="text-xs text-slate-500 mt-0.5">Analyze your weekly, monthly platform margins and metrics</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
                <span className="text-[10px] text-slate-500 block uppercase">Weekly Revenue</span>
                <p className="text-xl font-bold text-white">₹{worker.earningsWeekly || 0}</p>
              </div>
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
                <span className="text-[10px] text-slate-500 block uppercase">Monthly Revenue</span>
                <p className="text-xl font-bold text-white">₹{worker.earningsMonthly || 0}</p>
              </div>
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
                <span className="text-[10px] text-slate-500 block uppercase">Customer Rating</span>
                <p className="text-xl font-bold text-white flex items-center gap-1">
                  ⭐️ {worker.rating || 5.0} <span className="text-xs font-normal text-slate-500">({worker.reviewCount || 0} reviews)</span>
                </p>
              </div>
            </div>

            {/* Performance tips */}
            <div className="p-4 bg-blue-950/20 border border-blue-900/30 text-blue-400 text-xs rounded-xl space-y-1">
              <strong className="block text-white">💡 Pro Tip for Higher search rankings:</strong>
              <p className="text-[11.5px] leading-relaxed text-blue-400/90">
                Technicians who maintain an active status above 10 hours a day and respond to client chat messages within 2 minutes receive priority assignments and higher automated search listings.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-6">
            <div>
              <h2 className="text-base font-bold font-display text-white">Store Address & Settlement bank</h2>
              <p className="text-xs text-slate-500 mt-0.5">Manage your service coverage area and bank accounts</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Settlement Bank</h3>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                    <span className="text-slate-500">Bank Name</span>
                    <span className="text-white font-medium">{worker.bankDetails?.bankName || 'Not Set'}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                    <span className="text-slate-500">Account Number</span>
                    <span className="text-white font-mono font-medium">{worker.bankDetails?.accountNumber || 'Not Set'}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500">IFSC Code</span>
                    <span className="text-white font-mono font-medium">{worker.bankDetails?.ifscCode || 'Not Set'}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Service Areas</h3>
                <div className="flex flex-wrap gap-2">
                  {worker.serviceAreas?.map((area: string) => (
                    <span key={area} className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-300">
                      📍 {area}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Completion Modal dialog */}
      <AnimatePresence>
        {showCompletionDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" id="completion-dialog">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md p-6 bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="font-bold text-sm text-white font-display">Declare service completion</h3>
                <button onClick={() => setShowCompletionDialog(null)} className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitCompletion} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold">Repair/Material Cost (INR)</label>
                  <input
                    type="number"
                    required
                    placeholder="Enter cost (e.g. 800)"
                    value={actualCost}
                    onChange={(e) => setActualCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                  <span className="text-[10px] text-slate-500">This cost does not include emergency priority fees. Platform will combine them automatically on invoice.</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
                    Completed Repair Photo URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/completed-sink.jpg"
                    value={completedPhoto}
                    onChange={(e) => setCompletedPhoto(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                  <span className="text-[10px] text-slate-500">Provide a URL showing completed, clean repair for platform audit records.</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition-colors"
                >
                  Generate Dynamic Invoice QR Code
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Review reply modal */}
      <AnimatePresence>
        {replyingReview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" id="reply-review-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md p-6 bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="font-bold text-sm text-white font-display">Reply to Customer Review</h3>
                <button onClick={() => setReplyingReview(null)} className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleReviewReplySubmit} className="space-y-4 text-xs">
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-1">
                  <span className="text-[10px] text-slate-500">CUSTOMER FEEDBACK:</span>
                  <p className="text-slate-300 italic font-medium">"{replyingReview.reviewText}"</p>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold">Your Professional Reply</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Thank you Kaushal! Pleased to resolve the Basins and repair pipe. Let me know if you need more plumbing help."
                    value={reviewReplyText}
                    onChange={(e) => setReviewReplyText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-colors"
                >
                  Post Public Reply
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Message Chat Modal Overlay */}
      <AnimatePresence>
        {selectedChat && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md h-[480px] bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 flex flex-col overflow-hidden"
            >
              {/* Chat Header */}
              <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0">
                <div>
                  <h4 className="text-xs font-bold text-white font-display">Chat: {selectedChat.customerName}</h4>
                  <span className="text-[9px] text-blue-400">Scheduled Client</span>
                </div>
                <button
                  onClick={() => setSelectedChat(null)}
                  className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/25">
                {chatMessages.length === 0 ? (
                  <p className="text-[11px] text-slate-500 text-center italic py-4">No messages yet. Send directions/greeting to the customer.</p>
                ) : (
                  chatMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.senderType === 'worker' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                        m.senderType === 'worker'
                          ? 'bg-blue-600 text-white rounded-tr-none'
                          : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/50'
                      }`}>
                        {m.text}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendMessage} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2 shrink-0">
                <input
                  type="text"
                  placeholder="Ask directions, specify arrival timeline..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 text-xs rounded-xl px-3.5 py-2 text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-500"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
