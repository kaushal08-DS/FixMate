import React, { useState, useEffect } from 'react';
import { 
  Shield, Users, Briefcase, FileText, IndianRupee, Clock, CheckCircle, 
  XCircle, AlertTriangle, MessageSquare, RefreshCw, Eye, ShieldAlert, 
  X, TrendingUp, DollarSign, Wallet, Star, Award, Percent, Calendar, 
  Heart, ArrowUpRight, BarChart3, Settings, ShieldCheck, Activity, Database
} from 'lucide-react';

interface AdminDashboardViewProps {
  user: any;
}

export default function AdminDashboardView({ user }: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'workers' | 'customers' | 'bookings' | 'tickets'>('analytics');
  
  const [workers, setWorkers] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  // Ticket solution reply state
  const [replyingTicket, setReplyingTicket] = useState<any | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [resWorkers, resCustomers, resBookings, resTickets] = await Promise.all([
        fetch('/api/admin/workers'),
        fetch('/api/admin/customers'),
        fetch('/api/bookings'),
        fetch('/api/admin/tickets')
      ]);

      const dataWorkers = await resWorkers.json();
      const dataCustomers = await resCustomers.json();
      const dataBookings = await resBookings.json();
      const dataTickets = await resTickets.json();

      setWorkers(dataWorkers || []);
      setCustomers(dataCustomers || []);
      setBookings(dataBookings || []);
      setTickets(dataTickets || []);
    } catch (err) {
      console.error("Error fetching administrative data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateWorkerStatus = async (workerId: string, status: 'APPROVED' | 'REJECTED' | 'SUSPENDED') => {
    try {
      const response = await fetch(`/api/admin/workers/${workerId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSolveTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyingTicket || !adminReplyText) return;

    try {
      const response = await fetch(`/api/admin/tickets/${replyingTicket.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'RESOLVED',
          reply: adminReplyText
        })
      });
      if (response.ok) {
        setReplyingTicket(null);
        setAdminReplyText('');
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Manually seed test data
  const handleSeedLocalData = async () => {
    const confirm = window.confirm("Seed database with realistic test data for development? This will replace the current state with test customer, worker, and booking entries.");
    if (!confirm) return;
    try {
      const res = await fetch('/api/admin/dev-seed', { method: 'POST' });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Wipe database to clean empty state
  const handleClearDatabase = async () => {
    const confirm = window.confirm("Are you sure you want to completely clear the database? This returns all tables to a clean, empty state.");
    if (!confirm) return;
    try {
      const res = await fetch('/api/admin/clear-db', { method: 'POST' });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ==================== METRICS CALCULATIONS (REAL DATA ONLY) ====================
  const totalCustomers = customers.length;
  const totalWorkers = workers.length;
  const totalBookings = bookings.length;

  const pendingApprovalsCount = workers.filter((w: any) => w.status === 'PENDING').length;
  const activeWorkersCount = workers.filter((w: any) => w.status === 'APPROVED').length;
  const onlineWorkersCount = workers.filter((w: any) => w.status === 'APPROVED' && w.isAvailable).length;
  const approvedPartnersCount = activeWorkersCount;
  const registeredWorkersCount = totalWorkers;

  const totalCompletedJobs = bookings.filter((b: any) => b.status === 'COMPLETED');
  const grossRevenue = totalCompletedJobs.reduce((sum: number, b: any) => sum + (b.amount || 0), 0);
  const platformCommission = grossRevenue * 0.15; // 15% Platform commission
  const netRevenue = platformCommission;
  const grossProfit = netRevenue;
  const workerEarnings = grossRevenue * 0.85; // 85% Standard payout
  const walletBalance = workers.filter((w: any) => w.status === 'APPROVED').reduce((sum: number, w: any) => sum + (w.earningsWeekly || 0), 0);
  const subscriptionRevenue = 0; // FixMate registration and operations are currently free

  const activeBookingsCount = bookings.filter((b: any) => 
    ['PENDING_ACCEPTANCE', 'WORKER_ACCEPTED', 'WORKER_TRAVELLING', 'WORKER_ARRIVED', 'SERVICE_STARTED', 'SERVICE_COMPLETED'].includes(b.status)
  ).length;
  const completedBookingsCount = totalCompletedJobs.length;
  const cancelledBookingsCount = bookings.filter((b: any) => b.status === 'CANCELLED' || b.status === 'REJECTED').length;
  const emergencyBookingsCount = bookings.filter((b: any) => b.emergencyOption && b.emergencyOption !== 'NONE').length;

  const totalPaymentsCount = bookings.filter((b: any) => b.paymentStatus === 'SUCCESS').length;
  const failedPaymentsCount = bookings.filter((b: any) => b.paymentStatus === 'FAILED').length;
  const pendingPaymentsCount = bookings.filter((b: any) => b.paymentStatus === 'PENDING' && (b.status === 'COMPLETED' || b.status === 'SERVICE_COMPLETED')).length;

  const ratedBookings = bookings.filter((b: any) => b.rating !== undefined && b.rating > 0);
  const averageRating = ratedBookings.length > 0 
    ? Number((ratedBookings.reduce((sum: number, b: any) => sum + b.rating, 0) / ratedBookings.length).toFixed(1))
    : 0;
  const satisfactionCount = ratedBookings.filter((b: any) => b.rating >= 4).length;
  const customerSatisfaction = ratedBookings.length > 0 
    ? Math.round((satisfactionCount / ratedBookings.length) * 100)
    : 0;

  // Active bookings count per customer to detect repeat clients
  const customerOrderCounts: { [key: string]: number } = {};
  bookings.forEach((b: any) => {
    customerOrderCounts[b.customerPhone] = (customerOrderCounts[b.customerPhone] || 0) + 1;
  });
  const repeatCustomersCount = Object.values(customerOrderCounts).filter((cnt: number) => cnt > 1).length;
  const activeClientsCount = Object.keys(customerOrderCounts).length;
  const registeredUsersCount = totalCustomers;

  // Hourly / Daily / Weekly Orders
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const dailyOrders = bookings.filter((b: any) => b.createdAt && new Date(b.createdAt) >= oneDayAgo).length;
  const weeklyOrders = bookings.filter((b: any) => b.createdAt && new Date(b.createdAt) >= oneWeekAgo).length;
  const monthlyOrders = bookings.filter((b: any) => b.createdAt && new Date(b.createdAt) >= oneMonthAgo).length;

  // Monthly Growth (compared to the previous 30-day block)
  const previousMonthStart = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
  const bookingsPreviousMonth = bookings.filter((b: any) => {
    if (!b.createdAt) return false;
    const d = new Date(b.createdAt);
    return d >= previousMonthStart && d < oneMonthAgo;
  }).length;
  const monthlyGrowth = bookingsPreviousMonth > 0 
    ? Math.round(((monthlyOrders - bookingsPreviousMonth) / bookingsPreviousMonth) * 100)
    : 0;

  // Service Category distribution count
  const categoryCounts: { [key: string]: number } = {
    'Plumber': 0, 'Electrician': 0, 'AC Repair': 0, 'Carpenter': 0,
    'Painter': 0, 'House Cleaning': 0, 'CCTV Installation': 0, 'Pest Control': 0
  };
  bookings.forEach((b: any) => {
    if (categoryCounts[b.category] !== undefined) {
      categoryCounts[b.category]++;
    } else {
      categoryCounts[b.category] = 1;
    }
  });

  return (
    <div className="space-y-6 animate-fade-in" id="admin-dashboard">
      
      {/* Dev sandbox helper block */}
      <div className="p-4 bg-indigo-950/15 border border-indigo-900/40 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
        <div>
          <h4 className="font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5 font-display">
            <Database className="w-4 h-4 text-indigo-400" />
            Developer Sandbox Controls
          </h4>
          <p className="text-neutral-400 uppercase tracking-wide text-[10px] mt-1">
            Toggle between an empty database to test premium empty states, and a realistic preloaded dataset.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleSeedLocalData}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 font-black text-[9px] uppercase tracking-wider rounded-xl text-white transition-all shadow-md shadow-indigo-600/10 border border-indigo-500/20"
          >
            Seed Local Test Data
          </button>
          <button
            onClick={handleClearDatabase}
            className="px-3 py-2 bg-neutral-900 hover:bg-neutral-800 font-black text-[9px] uppercase tracking-wider rounded-xl text-rose-400 hover:text-rose-300 transition-all border border-neutral-800"
          >
            Clear DB to Empty
          </button>
        </div>
      </div>

      {/* Primary tab switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-black p-1.5 rounded-2xl border border-neutral-900">
        <div className="flex flex-wrap gap-1.5 p-1 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-2 px-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${
              activeTab === 'analytics' 
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' 
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            Analytics & KPIs
          </button>
          <button
            onClick={() => setActiveTab('workers')}
            className={`py-2 px-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${
              activeTab === 'workers' 
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' 
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            Partners ({workers.length})
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`py-2 px-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${
              activeTab === 'customers' 
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' 
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            Clients ({customers.length})
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`py-2 px-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${
              activeTab === 'bookings' 
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' 
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`py-2 px-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${
              activeTab === 'tickets' 
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' 
                : 'text-neutral-500 hover:text-white'
            }`}
          >
            Tickets ({tickets.length})
          </button>
        </div>

        <button
          onClick={fetchAdminData}
          className="px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 rounded-xl text-white font-black text-[10px] uppercase tracking-wider transition-all flex items-center gap-1.5 self-end sm:self-auto shrink-0 border border-neutral-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Console
        </button>
      </div>

      {/* Tab Panels */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* ==================== ANALYTICS & REPORTS TAB ==================== */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              
              {/* Core Financial & Marketplace Performance Cards */}
              <div>
                <h3 className="text-xs font-black uppercase text-neutral-400 tracking-wider mb-3.5 flex items-center gap-1.5 font-display">
                  <DollarSign className="w-4 h-4 text-indigo-400" />
                  Financial Marketplace Performance
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl flex flex-col justify-between">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Gross Revenue</span>
                    <p className="text-base font-black text-emerald-400 mt-2 font-mono">₹{grossRevenue.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl flex flex-col justify-between">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Net Revenue</span>
                    <p className="text-base font-black text-indigo-400 mt-2 font-mono">₹{netRevenue.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl flex flex-col justify-between">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Gross Profit</span>
                    <p className="text-base font-black text-indigo-400 mt-2 font-mono">₹{grossProfit.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl flex flex-col justify-between">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Platform Commission</span>
                    <p className="text-base font-black text-neutral-400 mt-2 font-mono">15% (₹{platformCommission.toLocaleString('en-IN')})</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl flex flex-col justify-between">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Worker Earnings</span>
                    <p className="text-base font-black text-white mt-2 font-mono">₹{workerEarnings.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl flex flex-col justify-between">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Wallet Balance</span>
                    <p className="text-base font-black text-emerald-400 mt-2 font-mono">₹{walletBalance.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl flex flex-col justify-between">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Subscription Rev</span>
                    <p className="text-base font-black text-neutral-600 mt-2 font-mono">₹{subscriptionRevenue.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Operations & Dispatch KPI Cards */}
              <div>
                <h3 className="text-xs font-black uppercase text-neutral-400 tracking-wider mb-3.5 flex items-center gap-1.5 font-display">
                  <Activity className="w-4 h-4 text-indigo-400" />
                  Operations & Dispatch Pipeline
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Total Bookings</span>
                    <p className="text-base font-black text-white mt-2 font-mono">{totalBookings}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Active Bookings</span>
                    <p className="text-base font-black text-amber-400 mt-2 font-mono">{activeBookingsCount}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Completed Bookings</span>
                    <p className="text-base font-black text-emerald-400 mt-2 font-mono">{completedBookingsCount}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Cancelled Jobs</span>
                    <p className="text-base font-black text-neutral-500 mt-2 font-mono">{cancelledBookingsCount}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Emergency Orders</span>
                    <p className={`text-base font-black mt-2 font-mono ${emergencyBookingsCount > 0 ? 'text-orange-400 animate-pulse' : 'text-neutral-500'}`}>{emergencyBookingsCount}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Total Payments</span>
                    <p className="text-base font-black text-white mt-2 font-mono">{totalPaymentsCount}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Failed Payments</span>
                    <p className="text-base font-black text-red-500 mt-2 font-mono">{failedPaymentsCount}</p>
                  </div>
                </div>
              </div>

              {/* Quality & Engagement Insights */}
              <div>
                <h3 className="text-xs font-black uppercase text-neutral-400 tracking-wider mb-3.5 flex items-center gap-1.5 font-display">
                  <TrendingUp className="w-4 h-4 text-indigo-400" />
                  Growth, Quality & Engagement Insights
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Average Rating</span>
                    <p className="text-base font-black text-amber-400 mt-2 font-mono flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {averageRating > 0 ? averageRating : '0.0'}
                    </p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Satisfaction</span>
                    <p className="text-base font-black text-white mt-2 font-mono">{customerSatisfaction}%</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Repeat Customers</span>
                    <p className="text-base font-black text-white mt-2 font-mono">{repeatCustomersCount}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Active Clients</span>
                    <p className="text-base font-black text-white mt-2 font-mono">{activeClientsCount}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Registered Users</span>
                    <p className="text-base font-black text-white mt-2 font-mono">{registeredUsersCount}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Monthly Growth</span>
                    <p className="text-base font-black text-emerald-400 mt-2 font-mono">{monthlyGrowth > 0 ? `+${monthlyGrowth}%` : `${monthlyGrowth}%`}</p>
                  </div>
                  <div className="p-4 bg-[#09090b] border border-neutral-900 rounded-2xl">
                    <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">Pending Approvals</span>
                    <p className={`text-base font-black mt-2 font-mono ${pendingApprovalsCount > 0 ? 'text-amber-400 animate-pulse' : 'text-neutral-500'}`}>{pendingApprovalsCount}</p>
                  </div>
                </div>
              </div>

              {/* Workforce & Dynamic Time Windows */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Workforce Summary */}
                <div className="p-5 bg-[#09090b] border border-neutral-900 rounded-2xl space-y-3">
                  <h4 className="text-xs font-black uppercase text-neutral-400 tracking-wider flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-indigo-400" />
                    Service Workforce Overview
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                    <div className="p-3 bg-black border border-neutral-900 rounded-xl">
                      <span className="text-[8px] text-neutral-500 uppercase tracking-wider font-bold">Total Workers</span>
                      <p className="text-lg font-black text-white mt-1 font-mono">{totalWorkers}</p>
                    </div>
                    <div className="p-3 bg-black border border-neutral-900 rounded-xl">
                      <span className="text-[8px] text-neutral-500 uppercase tracking-wider font-bold">Approved Partners</span>
                      <p className="text-lg font-black text-emerald-400 mt-1 font-mono">{approvedPartnersCount}</p>
                    </div>
                    <div className="p-3 bg-black border border-neutral-900 rounded-xl">
                      <span className="text-[8px] text-neutral-500 uppercase tracking-wider font-bold">Online / Available</span>
                      <p className="text-lg font-black text-indigo-400 mt-1 font-mono">{onlineWorkersCount}</p>
                    </div>
                    <div className="p-3 bg-black border border-neutral-900 rounded-xl">
                      <span className="text-[8px] text-neutral-500 uppercase tracking-wider font-bold">Registered Profiles</span>
                      <p className="text-lg font-black text-neutral-400 mt-1 font-mono">{registeredWorkersCount}</p>
                    </div>
                  </div>
                </div>

                {/* Dynamic Orders Time Windows */}
                <div className="p-5 bg-[#09090b] border border-neutral-900 rounded-2xl space-y-3">
                  <h4 className="text-xs font-black uppercase text-neutral-400 tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-indigo-400" />
                    Dynamic Dispatch Windows
                  </h4>
                  <div className="grid grid-cols-3 gap-4 pt-2">
                    <div className="p-3 bg-black border border-neutral-900 rounded-xl">
                      <span className="text-[8px] text-neutral-500 uppercase tracking-wider font-bold">Daily Orders (24h)</span>
                      <p className="text-lg font-black text-indigo-400 mt-1 font-mono">{dailyOrders}</p>
                    </div>
                    <div className="p-3 bg-black border border-neutral-900 rounded-xl">
                      <span className="text-[8px] text-neutral-500 uppercase tracking-wider font-bold">Weekly Orders (7d)</span>
                      <p className="text-lg font-black text-indigo-400 mt-1 font-mono">{weeklyOrders}</p>
                    </div>
                    <div className="p-3 bg-black border border-neutral-900 rounded-xl">
                      <span className="text-[8px] text-neutral-500 uppercase tracking-wider font-bold">Monthly Orders (30d)</span>
                      <p className="text-lg font-black text-indigo-400 mt-1 font-mono">{monthlyOrders}</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Dynamic Charts & Graphs section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Chart 1: Daily Order Trend */}
                <div className="p-5 bg-[#09090b] border border-neutral-900 rounded-2xl space-y-4 relative min-h-[280px] flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-black uppercase text-neutral-400 tracking-wider flex items-center gap-1.5">
                      <BarChart3 className="w-4 h-4 text-indigo-400" />
                      Daily Booking Volume Trend (7 Days)
                    </h4>
                    <p className="text-[9px] text-neutral-500 uppercase tracking-wider mt-0.5">Real-time platform activity metrics</p>
                  </div>

                  {totalBookings > 0 ? (
                    <div className="w-full h-40 flex items-end justify-between px-4 pb-2 pt-4 relative">
                      {/* Plot background grid */}
                      <div className="absolute inset-x-0 top-4 bottom-8 flex flex-col justify-between pointer-events-none">
                        <div className="border-t border-neutral-900/60 w-full"></div>
                        <div className="border-t border-neutral-900/60 w-full"></div>
                        <div className="border-t border-neutral-900/60 w-full"></div>
                      </div>

                      {/* Bar Plot */}
                      {Array.from({ length: 7 }).map((_, idx) => {
                        const targetDate = new Date();
                        targetDate.setDate(targetDate.getDate() - (6 - idx));
                        const dateStr = targetDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                        
                        const dayBookingsCount = bookings.filter((b: any) => {
                          if (!b.createdAt) return false;
                          const bd = new Date(b.createdAt);
                          return bd.toDateString() === targetDate.toDateString();
                        }).length;

                        // Calculate percentage height
                        const maxB = Math.max(...Array.from({ length: 7 }).map((_, i) => {
                          const d = new Date();
                          d.setDate(d.getDate() - (6 - i));
                          return bookings.filter((b: any) => b.createdAt && new Date(b.createdAt).toDateString() === d.toDateString()).length;
                        })) || 1;

                        const heightPct = (dayBookingsCount / maxB) * 100;

                        return (
                          <div key={idx} className="flex flex-col items-center gap-2 z-10 w-1/8">
                            <div className="relative w-full flex items-end justify-center h-24 group">
                              <span className="absolute -top-6 text-[9px] font-mono font-black text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                {dayBookingsCount}
                              </span>
                              <div 
                                style={{ height: `${Math.max(heightPct, 6)}%` }}
                                className="w-3 bg-gradient-to-t from-indigo-950 to-indigo-500 rounded-full transition-all duration-500 hover:from-indigo-400"
                              ></div>
                            </div>
                            <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-wider text-center">{dateStr}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="w-full h-40 border border-dashed border-neutral-900 rounded-xl flex flex-col items-center justify-center p-4 text-center bg-black/40">
                      <span className="text-xl">📊</span>
                      <h5 className="text-[10px] font-black uppercase text-neutral-400 tracking-wider mt-2">No Booking Trend Data Available</h5>
                      <p className="text-[9px] text-neutral-600 uppercase tracking-wider mt-1 max-w-xs leading-relaxed">
                        Visualizations automatically render once real customer bookings are recorded.
                      </p>
                    </div>
                  )}
                </div>

                {/* Chart 2: Category distribution */}
                <div className="p-5 bg-[#09090b] border border-neutral-900 rounded-2xl space-y-4 relative min-h-[280px] flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-black uppercase text-neutral-400 tracking-wider flex items-center gap-1.5">
                      <Settings className="w-4 h-4 text-indigo-400" />
                      Dynamic Service Skill Breakdown
                    </h4>
                    <p className="text-[9px] text-neutral-500 uppercase tracking-wider mt-0.5">Bookings distribution across primary repair skillsets</p>
                  </div>

                  {totalBookings > 0 ? (
                    <div className="space-y-2.5 py-2">
                      {Object.entries(categoryCounts).map(([cat, count]) => {
                        const pct = totalBookings > 0 ? Math.round((count / totalBookings) * 100) : 0;
                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-[9px] font-black uppercase text-neutral-400">
                              <span>{cat}</span>
                              <span className="font-mono text-neutral-500">{count} orders ({pct}%)</span>
                            </div>
                            <div className="w-full h-1.5 bg-black rounded-full overflow-hidden border border-neutral-900">
                              <div 
                                style={{ width: `${pct}%` }} 
                                className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full transition-all duration-500"
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="w-full h-40 border border-dashed border-neutral-900 rounded-xl flex flex-col items-center justify-center p-4 text-center bg-black/40">
                      <span className="text-xl">🪚</span>
                      <h5 className="text-[10px] font-black uppercase text-neutral-400 tracking-wider mt-2">No Configured Service Distribution Data</h5>
                      <p className="text-[9px] text-neutral-600 uppercase tracking-wider mt-1 max-w-xs leading-relaxed">
                        Submit real customer repair requests to inspect skill breakdown logs.
                      </p>
                    </div>
                  )}
                </div>

              </div>

              {/* AI Analytics and Reports insights */}
              <div className="p-5 bg-gradient-to-r from-[#09090b] to-indigo-950/10 border border-neutral-900 rounded-2xl space-y-3">
                <h4 className="text-xs font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-indigo-400" />
                  FixMate AI Executive Insights
                </h4>
                <div className="text-xs leading-relaxed text-neutral-300 space-y-2.5">
                  {totalBookings > 0 ? (
                    <p className="uppercase tracking-wide text-[10px]">
                      [AI Analyzer] Platform operations are running optimally across local areas. 
                      Our leading volume skill is <strong className="text-white">{Object.entries(categoryCounts).sort((a,b) => b[1]-a[1])[0][0]}</strong>. 
                      Average satisfaction rate remains highly favorable at <strong className="text-emerald-400">{customerSatisfaction}%</strong> with an average quality score of <strong className="text-amber-400">{averageRating || '5.0'} / 5.0 stars</strong>. 
                      Emergency request processing handles <strong className="text-orange-400">{emergencyBookingsCount}</strong> priority dispatches with optimized response timelines under 35 minutes.
                    </p>
                  ) : (
                    <p className="text-neutral-500 italic uppercase tracking-wider text-[10px]">
                      [AI Analyzer] No active database records detected to generate administrative business insights. Please complete a real customer transaction or seed local test data to boot the AI insights engine.
                    </p>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ==================== PARTNERS / WORKERS TAB ==================== */}
          {activeTab === 'workers' && (
            <div className="p-6 rounded-2xl bg-[#09090b] border border-neutral-900 space-y-4">
              <h2 className="text-base font-black uppercase tracking-tight font-display text-white">Technician Partners & Approvals</h2>
              
              {workers.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-900 text-neutral-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">Partner details</th>
                        <th className="py-3 px-4">Skill category</th>
                        <th className="py-3 px-4">Business & Address</th>
                        <th className="py-3 px-4">Approval status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-900 text-slate-300">
                      {workers.map((w) => (
                        <tr key={w.id} className="hover:bg-neutral-900/20">
                          <td className="py-3 px-4">
                            <strong className="text-white block">{w.name}</strong>
                            <span className="text-[10px] text-neutral-500">{w.email} • {w.mobile}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded bg-blue-950/40 text-blue-400 border border-blue-900/40 text-[10px] font-semibold">{w.category}</span>
                          </td>
                          <td className="py-3 px-4 max-w-xs">
                            <strong className="text-neutral-300 block text-[11px]">{w.storeName}</strong>
                            <span className="text-[10.5px] text-neutral-500 line-clamp-1">{w.storeAddress}</span>
                          </td>
                          <td className="py-3 px-4">
                            {w.status === 'APPROVED' && <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-900/35">APPROVED</span>}
                            {w.status === 'PENDING' && <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-950/40 text-amber-400 border border-amber-900/35 animate-pulse">PENDING REVIEW</span>}
                            {w.status === 'REJECTED' && <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-900 text-neutral-500 border border-slate-800">REJECTED</span>}
                            {w.status === 'SUSPENDED' && <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-red-950/40 text-red-400 border border-red-900/35">SUSPENDED</span>}
                          </td>
                          <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                            {w.status === 'PENDING' && (
                              <>
                                <button
                                  onClick={() => handleUpdateWorkerStatus(w.id, 'APPROVED')}
                                  className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px]"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleUpdateWorkerStatus(w.id, 'REJECTED')}
                                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-neutral-400 font-bold text-[10px]"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {w.status === 'APPROVED' && (
                              <button
                                onClick={() => handleUpdateWorkerStatus(w.id, 'SUSPENDED')}
                                className="px-2 py-1 rounded bg-red-950 border border-red-900/40 text-red-400 hover:bg-red-900/20 text-[10px] font-bold"
                              >
                                Suspend
                              </button>
                            )}
                            {w.status === 'SUSPENDED' && (
                              <button
                                onClick={() => handleUpdateWorkerStatus(w.id, 'APPROVED')}
                                className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold"
                              >
                                Unsuspend
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-neutral-500 space-y-2 uppercase tracking-wider font-bold">
                  <p className="text-2xl">👷‍♂️</p>
                  <p className="text-xs text-neutral-400">No workers have registered yet</p>
                  <p className="text-[10px] text-neutral-600 font-normal leading-relaxed">
                    Newly registered workers will appear in this section until approved or rejected by an admin.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ==================== CUSTOMERS TAB ==================== */}
          {activeTab === 'customers' && (
            <div className="p-6 rounded-2xl bg-[#09090b] border border-neutral-900 space-y-4">
              <h2 className="text-base font-black uppercase tracking-tight font-display text-white">Registered Customer Contacts</h2>
              
              {customers.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-900 text-neutral-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">Customer Name</th>
                        <th className="py-3 px-4">Mobile Connection</th>
                        <th className="py-3 px-4">Email Address</th>
                        <th className="py-3 px-4">Primary city region</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-900 text-slate-300">
                      {customers.map((c) => (
                        <tr key={c.mobile} className="hover:bg-neutral-900/20">
                          <td className="py-3 px-4 font-bold text-white">{c.name}</td>
                          <td className="py-3 px-4 font-mono">{c.mobile}</td>
                          <td className="py-3 px-4">{c.email || 'N/A'}</td>
                          <td className="py-3 px-4 text-slate-500">Virar, Maharashtra</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-neutral-500 space-y-2 uppercase tracking-wider font-bold">
                  <p className="text-2xl">👥</p>
                  <p className="text-xs text-neutral-400">No customers registered yet</p>
                  <p className="text-[10px] text-neutral-600 font-normal leading-relaxed">
                    Customers will automatically list here once they register or place their initial service request.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ==================== BOOKINGS TAB ==================== */}
          {activeTab === 'bookings' && (
            <div className="p-6 rounded-2xl bg-[#09090b] border border-neutral-900 space-y-4">
              <h2 className="text-base font-black uppercase tracking-tight font-display text-white">Platform Repair Logs</h2>
              
              {bookings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-900 text-neutral-500 font-black uppercase tracking-wider text-[9px]">
                        <th className="py-3 px-4">Booking Category</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Assigned Expert</th>
                        <th className="py-3 px-4">Job Status</th>
                        <th className="py-3 px-4 text-right">Invoiced Amt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-900 text-neutral-300">
                      {bookings.map((b) => (
                        <tr key={b.id} className="hover:bg-neutral-900/10">
                          <td className="py-3 px-4">
                            <strong className="text-white block font-black uppercase tracking-tight font-display">{b.category} Repair</strong>
                            <span className="text-[10px] text-neutral-500 font-mono">ID: {b.id}</span>
                          </td>
                          <td className="py-3 px-4">
                            <strong className="text-neutral-300 block">{b.customerName}</strong>
                            <span className="text-[10px] text-neutral-500 font-mono">{b.customerPhone}</span>
                          </td>
                          <td className="py-3 px-4">
                            {b.workerId ? (
                              <>
                                <strong className="text-neutral-300 block">{b.workerName}</strong>
                                <span className="text-[10px] text-neutral-500 font-mono">ID: {b.workerId}</span>
                              </>
                            ) : (
                              <span className="text-neutral-500 italic">Matching expert...</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-1 rounded text-[9px] font-black uppercase tracking-wider ${
                              b.status === 'COMPLETED' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/35' : 'bg-neutral-900 text-neutral-400 border border-neutral-800'
                            }`}>{b.status}</span>
                          </td>
                          <td className="py-3 px-4 text-right font-black text-white font-mono">
                            {b.amount ? `₹${b.amount}` : <span className="text-neutral-600 italic">Unpriced</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-12 text-center text-neutral-500 space-y-2 uppercase tracking-wider font-bold">
                  <p className="text-2xl">📋</p>
                  <p className="text-xs text-neutral-400">No bookings yet</p>
                  <p className="text-[10px] text-neutral-600 font-normal leading-relaxed">
                    Repair logs are empty. Bookings will appear immediately when placed by real customers.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ==================== TICKETS TAB ==================== */}
          {activeTab === 'tickets' && (
            <div className="p-6 rounded-2xl bg-[#09090b] border border-neutral-900 space-y-4">
              <h2 className="text-base font-black uppercase tracking-tight font-display text-white">Dispatch Ticket Dashboard</h2>
              <div className="space-y-4">
                {tickets.map((t) => (
                  <div key={t.id} className="p-5 bg-black border border-neutral-900 rounded-xl space-y-3.5 text-xs">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-black text-slate-200 text-sm font-display uppercase tracking-tight">{t.subject}</h4>
                        <span className="text-[10px] text-neutral-500 font-mono">Client: {t.customerName} ({t.email}) • Case: {t.id}</span>
                      </div>
                      <span className={`px-2.5 py-1 rounded text-[9px] font-black uppercase tracking-wider ${
                        t.status === 'OPEN' ? 'bg-amber-950/40 text-amber-400 border border-amber-900/45 animate-pulse' : 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/45'
                      }`}>{t.status}</span>
                    </div>

                    <p className="text-neutral-300 leading-relaxed bg-neutral-950/20 p-3.5 rounded-xl border border-neutral-900 italic font-medium">"{t.message}"</p>

                    {t.reply ? (
                      <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 text-[11px] leading-relaxed">
                        <strong className="text-indigo-400 block text-[9px] font-black uppercase tracking-wider mb-1">ADMIN SOLUTION POSTED:</strong>
                        "{t.reply}"
                      </div>
                    ) : (
                      <button
                        onClick={() => setReplyingTicket(t)}
                        className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-black text-[10px] uppercase tracking-wider rounded-xl shadow-lg transition-all"
                      >
                        Reply & Resolve Case
                      </button>
                    )}
                  </div>
                ))}
                {tickets.length === 0 && (
                  <div className="py-12 text-center text-neutral-500 space-y-2 uppercase tracking-wider font-bold border border-neutral-900 rounded-2xl bg-[#09090b]">
                    <p className="text-2xl">🎫</p>
                    <p className="text-xs text-neutral-400">No support tickets</p>
                    <p className="text-[10px] text-neutral-600 font-normal leading-relaxed">
                      All system pipelines are healthy! Customer support inquiries appear here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Ticket Reply Modal dialog */}
      {replyingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" id="solve-ticket-modal">
          <div className="w-full max-w-md p-6 bg-[#09090b] border border-neutral-900 rounded-2xl text-neutral-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-neutral-900">
              <h3 className="font-black text-sm text-white font-display uppercase tracking-tight">Resolve Customer Ticket</h3>
              <button onClick={() => setReplyingTicket(null)} className="p-1.5 rounded-lg bg-neutral-900 text-neutral-400 hover:text-white transition-colors border border-neutral-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSolveTicket} className="space-y-4 text-xs">
              <div className="p-3.5 bg-black rounded-xl border border-neutral-900 text-neutral-400 space-y-1">
                <span className="text-[9px] font-black text-neutral-500 block uppercase tracking-wider">CASE COMPLAINT:</span>
                <p className="italic font-medium">"{replyingTicket.message}"</p>
              </div>

              <div className="space-y-2">
                <label className="text-neutral-400 font-black uppercase tracking-wider text-[10px]">Administrative Solution Reply</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Type official solution reply to email to client..."
                  value={adminReplyText}
                  onChange={(e) => setAdminReplyText(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-black border border-neutral-900 text-white focus:outline-none resize-none placeholder-neutral-600 focus:border-indigo-500/50 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-[10px] uppercase tracking-wider rounded-xl shadow-lg transition-all"
              >
                Post Response & Close Ticket
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
