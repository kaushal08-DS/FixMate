import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, MapPin, Phone, Mail, User, ShieldAlert, Star, MessageSquare, Plus, Ticket, HelpCircle, Check, Send, AlertTriangle, RefreshCw, Sparkles, Navigation } from 'lucide-react';

interface CustomerDashboardViewProps {
  user: any;
  onRefreshUser: (updatedUser: any) => void;
}

export default function CustomerDashboardView({ user, onRefreshUser }: CustomerDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<'bookings' | 'profile' | 'support'>('bookings');
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  // Chat/Messaging State
  const [selectedBookingChat, setSelectedBookingChat] = useState<any | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);

  // Review Form State
  const [ratingBooking, setRatingBooking] = useState<any | null>(null);
  const [stars, setStars] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Support Ticket Form State
  const [tickets, setTickets] = useState<any[]>([]);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState('');

  // Payment simulator state
  const [simulatingPayment, setSimulatingPayment] = useState<string | null>(null);

  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const response = await fetch(`/api/bookings?customerPhone=${user.mobile}`);
      const data = await response.json();
      if (response.ok) {
        setBookings(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingBookings(false);
    }
  };

  const fetchTickets = async () => {
    try {
      const response = await fetch('/api/admin/tickets'); // In demo we filter locally
      const data = await response.json();
      if (response.ok) {
        setTickets(data.filter((t: any) => t.email === user.email));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBookings();
    fetchTickets();
  }, [user]);

  // Handle live chat fetch
  useEffect(() => {
    let interval: any;
    if (selectedBookingChat) {
      const fetchMessages = async () => {
        try {
          const res = await fetch(`/api/messages/${selectedBookingChat.id}`);
          const data = await res.json();
          if (res.ok) setChatMessages(data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchMessages();
      interval = setInterval(fetchMessages, 4000);
    }
    return () => clearInterval(interval);
  }, [selectedBookingChat]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedBookingChat) return;

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: selectedBookingChat.id,
          senderType: 'customer',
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

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingBooking) return;

    try {
      const response = await fetch(`/api/bookings/${ratingBooking.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: stars,
          reviewText
        })
      });
      if (response.ok) {
        setRatingBooking(null);
        setReviewText('');
        fetchBookings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMsg) return;

    setSubmittingTicket(true);
    setTicketSuccess('');

    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: user.name,
          email: user.email || 'kaushalgaikwad810@gmail.com',
          subject: ticketSubject,
          message: ticketMsg
        })
      });
      if (response.ok) {
        setTicketSubject('');
        setTicketMsg('');
        setTicketSuccess('Support ticket raised successfully! The FixMate assistance desk will contact you via email shortly.');
        fetchTickets();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingTicket(false);
    }
  };

  const simulateQRScanAndPay = async (bookingId: string) => {
    setSimulatingPayment(bookingId);
    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'COMPLETED',
          paymentMethod: 'UPI'
        })
      });
      if (response.ok) {
        setTimeout(() => {
          setSimulatingPayment(null);
          fetchBookings();
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setSimulatingPayment(null);
    }
  };

  // Status Badge Styling Helper
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING_ACCEPTANCE':
        return <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md bg-neutral-900 text-neutral-400 border border-neutral-800">Awaiting Partner</span>;
      case 'WORKER_ACCEPTED':
        return <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md bg-indigo-950/45 text-indigo-400 border border-indigo-900/35">Partner Assigned</span>;
      case 'WORKER_TRAVELLING':
        return <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md bg-indigo-950/45 text-indigo-400 border border-indigo-900/35">On The Way</span>;
      case 'WORKER_ARRIVED':
        return <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md bg-violet-950/45 text-violet-400 border border-violet-900/35 animate-pulse">Partner Arrived</span>;
      case 'SERVICE_STARTED':
        return <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md bg-amber-950/45 text-amber-400 border border-amber-900/35 animate-pulse">Work In Progress</span>;
      case 'SERVICE_COMPLETED':
        return <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md bg-emerald-950/45 text-emerald-400 border border-emerald-900/35">Work Completed</span>;
      case 'COMPLETED':
        return <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md bg-emerald-950/45 text-emerald-400 border border-emerald-900/35">Completed & Paid</span>;
      case 'REJECTED':
        return <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md bg-rose-950/45 text-rose-400 border border-rose-900/35">Declined</span>;
      default:
        return <span className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md bg-neutral-900 text-neutral-300">{status}</span>;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8" id="customer-dashboard">
      {/* Sidebar Navigation */}
      <div className="lg:col-span-1 space-y-4">
        <div className="p-5 rounded-2xl bg-[#09090b] border border-neutral-900 text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center mx-auto text-white text-xl font-black font-display uppercase shadow-lg shadow-indigo-900/25">
            {user.name ? user.name[0] : 'K'}
          </div>
          <div>
            <h3 className="font-black text-sm text-white font-display uppercase tracking-tight">{user.name}</h3>
            <p className="text-[10px] text-neutral-500 font-mono mt-0.5">{user.mobile}</p>
          </div>
          <span className="inline-block px-2.5 py-1 text-[9px] font-black uppercase tracking-widest bg-black text-indigo-400 rounded-md border border-indigo-950/45">
            FixMate Premium Customer
          </span>
        </div>

        <div className="flex flex-col gap-1.5 p-1.5 bg-black rounded-2xl border border-neutral-900">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 ${
              activeTab === 'bookings'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10'
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            Repair Orders ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 ${
              activeTab === 'profile'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10'
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            Addresses & Profile
          </button>
          <button
            onClick={() => setActiveTab('support')}
            className={`w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-2.5 ${
              activeTab === 'support'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/10'
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            <Ticket className="w-4 h-4 shrink-0" />
            Support Help Desk ({tickets.length})
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="lg:col-span-3 space-y-6">
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold font-display text-white">Repair Bookings & Live Status</h2>
                <p className="text-xs text-slate-500 mt-0.5">Track your on-site plumber, electrician, and cooling repair jobs</p>
              </div>
              <button
                onClick={fetchBookings}
                className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                title="Refresh jobs"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {loadingBookings ? (
              <div className="py-20 flex justify-center items-center">
                <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : bookings.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-950 border border-slate-800 text-center text-slate-500 text-xs">
                You have not scheduled any repair services yet. Explore services on our homepage to get started!
              </div>
            ) : (
              <div className="space-y-5">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-5 rounded-2xl border border-slate-800 bg-slate-950/60 space-y-4"
                  >
                    {/* Header line of booking card */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-slate-900">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm text-white font-display">{booking.category} Repair</h3>
                          {getStatusBadge(booking.status)}
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono block mt-1">ORDER ID: {booking.id} • Scheduled {booking.date} at {booking.time}</span>
                      </div>
                      
                      <div className="flex gap-2">
                        {/* Chat button */}
                        {booking.status !== 'PENDING_ACCEPTANCE' && booking.status !== 'REJECTED' && (
                          <button
                            type="button"
                            onClick={() => setSelectedBookingChat(booking)}
                            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-[10.5px] rounded-lg font-medium flex items-center gap-1.5 transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                            Chat with Partner
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Complaint details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2 space-y-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Detailed Issue Reported</span>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/90 p-3 rounded-xl border border-slate-900">{booking.problemDescription}</p>
                      </div>
                      
                      <div className="space-y-2 text-xs text-slate-400 bg-slate-950/40 p-3 rounded-xl border border-slate-900/60">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Assigned Mechanic</span>
                        <div className="mt-1">
                          {booking.workerId ? (
                            <div>
                              <p className="font-bold text-white">{booking.workerName}</p>
                              <span className="text-[10px] text-slate-500">FixMate Certified Partner</span>
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-500 italic">Matching closest certified specialist in Virar West...</p>
                          )}
                        </div>
                        <div className="border-t border-slate-900 pt-2 mt-2">
                          <span className="text-[9px] text-slate-500 block uppercase">Service Address</span>
                          <span className="text-[10.5px] text-slate-300 line-clamp-1 mt-0.5">{booking.address}</span>
                        </div>
                      </div>
                    </div>

                    {/* Live Tracker progress bar */}
                    {booking.status !== 'PENDING_ACCEPTANCE' && booking.status !== 'REJECTED' && (
                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-900 space-y-3">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Job Dispatch Progress</span>
                        
                        <div className="grid grid-cols-5 gap-1 relative text-[9px] text-center">
                          {/* Progress Line */}
                          <div className="absolute top-2.5 left-0 right-0 h-0.5 bg-slate-800 -z-10"></div>
                          
                          <div className={`space-y-1.5 flex flex-col items-center ${booking.status !== 'PENDING_ACCEPTANCE' ? 'text-blue-400' : 'text-slate-600'}`}>
                            <span className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-[10px]">1</span>
                            <span>Assigned</span>
                          </div>
                          
                          <div className={`space-y-1.5 flex flex-col items-center ${['WORKER_TRAVELLING', 'WORKER_ARRIVED', 'SERVICE_STARTED', 'SERVICE_COMPLETED', 'COMPLETED'].includes(booking.status) ? 'text-blue-400' : 'text-slate-600'}`}>
                            <span className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-[10px]">2</span>
                            <span>On the Way</span>
                          </div>

                          <div className={`space-y-1.5 flex flex-col items-center ${['WORKER_ARRIVED', 'SERVICE_STARTED', 'SERVICE_COMPLETED', 'COMPLETED'].includes(booking.status) ? 'text-blue-400' : 'text-slate-600'}`}>
                            <span className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-[10px]">3</span>
                            <span>Arrived</span>
                          </div>

                          <div className={`space-y-1.5 flex flex-col items-center ${['SERVICE_STARTED', 'SERVICE_COMPLETED', 'COMPLETED'].includes(booking.status) ? 'text-blue-400' : 'text-slate-600'}`}>
                            <span className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-[10px]">4</span>
                            <span>In Progress</span>
                          </div>

                          <div className={`space-y-1.5 flex flex-col items-center ${['SERVICE_COMPLETED', 'COMPLETED'].includes(booking.status) ? 'text-emerald-400' : 'text-slate-600'}`}>
                            <span className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-[10px]">5</span>
                            <span>Done</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Service completed photo and dynamic QR Code Payment experience */}
                    {booking.status === 'SERVICE_COMPLETED' && (
                      <div className="p-4 rounded-xl border border-emerald-900/40 bg-emerald-950/15 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2.5">
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Completed Work Photo</span>
                          {booking.completedPhotoUrl ? (
                            <img
                              src={booking.completedPhotoUrl}
                              alt="Completed work proof"
                              className="w-full h-32 object-cover rounded-lg border border-emerald-800/40"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="h-32 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 text-xs italic">
                              No completed work photo uploaded.
                            </div>
                          )}
                        </div>

                        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3.5 flex flex-col items-center text-center">
                          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Dynamic QR Payment Code</span>
                          
                          {booking.qrCodeUrl ? (
                            <div className="space-y-2 flex flex-col items-center">
                              <img
                                src={booking.qrCodeUrl}
                                alt="Payment UPI QR"
                                className="w-28 h-28 bg-white p-1 rounded-md border border-slate-700"
                              />
                              <p className="text-white font-bold text-base">₹{booking.amount}</p>
                              <span className="text-[10px] text-slate-400 block max-w-[200px]">Scan this platform QR using GPAY, PhonePe, Paytm, or BHIM UPI to pay.</span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500 italic">No QR code generated yet.</span>
                          )}

                          <button
                            type="button"
                            disabled={simulatingPayment === booking.id}
                            onClick={() => simulateQRScanAndPay(booking.id)}
                            className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5"
                          >
                            {simulatingPayment === booking.id ? "Verifying UPI payment..." : "✔️ Simulate Scan & Success"}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Review and Rating display if Completed */}
                    {booking.status === 'COMPLETED' && (
                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-900/60 text-xs text-slate-400">
                        {booking.rating ? (
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-slate-300">Your Rated Feedback:</span>
                              <div className="flex items-center gap-0.5 ml-1">
                                {[...Array(booking.rating)].map((_, i) => (
                                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                ))}
                              </div>
                            </div>
                            <p className="italic text-slate-300">"{booking.reviewText}"</p>
                            {booking.reviewReply && (
                              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-850 text-slate-400 mt-2">
                                <strong className="text-blue-400 block text-[10px] mb-0.5">WORKER REPLY:</strong>
                                "{booking.reviewReply}"
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex justify-between items-center">
                            <span>How was your repair experience with {booking.workerName}?</span>
                            <button
                              onClick={() => setRatingBooking(booking)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[10.5px] rounded-lg shadow-md transition-colors"
                            >
                              ⭐️ Submit Review & Star
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-6">
            <div>
              <h2 className="text-base font-bold font-display text-white">Addresses & Profile Details</h2>
              <p className="text-xs text-slate-500 mt-0.5">Manage your lightweight customer profile and service directions</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Account Details</h3>
                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between py-2 border-b border-slate-900">
                    <span className="text-slate-500">Customer Name</span>
                    <span className="text-white font-medium">{user.name}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-900">
                    <span className="text-slate-500">Mobile Connection</span>
                    <span className="text-white font-mono font-medium">{user.mobile}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-900">
                    <span className="text-slate-500">Email Contact</span>
                    <span className="text-white font-medium">{user.email || 'Not provided'}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Saved Locations</h3>
                <div className="space-y-2.5">
                  {user.addresses?.map((addr: any) => (
                    <div key={addr.id} className="p-3 bg-slate-900 border border-slate-850 rounded-xl text-xs space-y-1">
                      <strong className="text-blue-400 block">{addr.tag}</strong>
                      <p className="text-slate-300 leading-relaxed">{addr.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'support' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Raise support ticket */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Create Support Case</h3>
              {ticketSuccess && (
                <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 text-emerald-400 text-xs rounded-xl">
                  {ticketSuccess}
                </div>
              )}
              <form onSubmit={handleCreateTicket} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Case Subject / Summary</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AC cooling issue persisting"
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-slate-900 border border-slate-800 text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Detailed Message</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Provide details about your support request..."
                    value={ticketMsg}
                    onChange={(e) => setTicketMsg(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-slate-900 border border-slate-800 text-white resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-colors"
                >
                  {submittingTicket ? "Raising case..." : "Raise Case Ticket"}
                </button>
              </form>
            </div>

            {/* Support history list */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Your Tickets History</h3>
              {tickets.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No active support ticket records found.</p>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {tickets.map((t) => (
                    <div key={t.id} className="p-3.5 bg-slate-900 border border-slate-850 rounded-xl space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <strong className="text-slate-200 block">{t.subject}</strong>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold tracking-wide uppercase ${
                          t.status === 'OPEN' ? 'bg-amber-950/40 text-amber-400 border border-amber-900/40' : 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40'
                        }`}>{t.status}</span>
                      </div>
                      <p className="text-slate-400 text-[11px] leading-relaxed">"{t.message}"</p>
                      {t.reply && (
                        <div className="p-2 bg-slate-950 border border-slate-800 text-[10.5px] rounded mt-2 text-slate-300">
                          <strong className="text-blue-400 block text-[9px] mb-0.5">ADMIN SOLUTION REPLY:</strong>
                          "{t.reply}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Review Modal Dialog */}
      <AnimatePresence>
        {ratingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" id="review-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md p-6 bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="font-bold text-sm text-white font-display">Rate repair of {ratingBooking.category}</h3>
                <button onClick={() => setRatingBooking(null)} className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white">
                  <XIcon className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={submitReview} className="space-y-4">
                <div className="space-y-1.5 text-center py-2">
                  <span className="text-xs text-slate-400 block mb-1">Tap stars to select rating</span>
                  <div className="flex justify-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setStars(num)}
                        className="p-0.5 transition-transform active:scale-95"
                      >
                        <Star className={`w-7 h-7 ${num <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400">Written Feedback</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe your satisfaction with parts used, service quality, and technician behavior..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg transition-colors"
                >
                  Submit Rated Feedback
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Support Chat Over Lay */}
      <AnimatePresence>
        {selectedBookingChat && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" id="chat-modal">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md h-[480px] bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 flex flex-col overflow-hidden"
            >
              {/* Chat Header */}
              <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
                    {selectedBookingChat.workerName ? selectedBookingChat.workerName[0] : 'W'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white font-display">{selectedBookingChat.workerName}</h4>
                    <span className="text-[9px] text-emerald-400">Active Repair Specialist</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedBookingChat(null)}
                  className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
                >
                  <XIcon className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-950/25">
                {chatMessages.length === 0 ? (
                  <p className="text-[11px] text-slate-500 text-center italic py-4">No chat history. Send a greeting message to start coordination!</p>
                ) : (
                  chatMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.senderType === 'customer' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                        m.senderType === 'customer'
                          ? 'bg-blue-600 text-white rounded-tr-none'
                          : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/50'
                      }`}>
                        {m.text}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Input Form */}
              <form onSubmit={handleSendMessage} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2 shrink-0">
                <input
                  type="text"
                  placeholder="Type directions, questions, coordinate timing..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 text-xs rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="p-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition-colors disabled:opacity-40"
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

function XIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
