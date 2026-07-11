import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Phone, Mail, User, Shield, Briefcase, Landmark, CheckCircle, AlertTriangle } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (token: string, user: any) => void;
}

const CATEGORIES = [
  "Plumber", "Electrician", "Carpenter", "Painter", "AC Repair", 
  "RO Repair", "House Cleaning", "Deep Cleaning", "CCTV Installation", 
  "TV Installation", "Furniture Assembly", "Curtain Installation", 
  "Door Lock Repair", "Packers & Movers", "Pest Control", "Water Tank Cleaning"
];

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [userType, setUserType] = useState<'customer' | 'worker' | 'admin'>('customer');
  const [isRegisteringWorker, setIsRegisteringWorker] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Customer Form State
  const [custMobile, setCustMobile] = useState('');
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');

  // Admin Form State
  const [adminEmail, setAdminEmail] = useState('');

  // Worker Form State
  const [workerName, setWorkerName] = useState('');
  const [workerStoreName, setWorkerStoreName] = useState('');
  const [workerStoreAddress, setWorkerStoreAddress] = useState('');
  const [workerMobile, setWorkerMobile] = useState('');
  const [workerEmail, setWorkerEmail] = useState('');
  const [workerCategory, setWorkerCategory] = useState(CATEGORIES[0]);
  const [workerBankName, setWorkerBankName] = useState('');
  const [workerBankAcc, setWorkerBankAcc] = useState('');
  const [workerBankIfsc, setWorkerBankIfsc] = useState('');

  const handleCustomerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!custMobile || !custName) {
      setError('Mobile Number and Full Name are required.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/customer-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: custMobile, name: custName, email: custEmail }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');
      
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!adminEmail) {
      setError('Admin Email is required.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminEmail }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unauthorized admin access');
      
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWorkerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!workerEmail && !workerMobile) {
      setError('Please provide either Email or Mobile Number to login.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/worker-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: workerEmail, mobile: workerMobile }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed');
      
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWorkerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (!workerName || !workerMobile || !workerEmail || !workerCategory || !workerStoreAddress) {
      setError('Please fill out all required fields marked with *');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        name: workerName,
        storeName: workerStoreName,
        storeAddress: workerStoreAddress,
        mobile: workerMobile,
        email: workerEmail,
        category: workerCategory,
        bankDetails: {
          bankName: workerBankName,
          accountNumber: workerBankAcc,
          ifscCode: workerBankIfsc
        },
        serviceAreas: ["Virar West", "Bolinj", "Virar East"]
      };

      const response = await fetch('/api/auth/worker-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registration failed');

      setSuccessMsg('Registration submitted! Admin review is in progress. Once approved, you can log in to your premium dashboard.');
      setIsRegisteringWorker(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" id="auth-modal-overlay">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-lg overflow-hidden border bg-[#09090b] border-neutral-900 rounded-2xl shadow-2xl text-slate-100 max-h-[90vh] flex flex-col"
        id="auth-modal"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-900">
          <div>
            <h2 className="text-xl font-black tracking-tighter font-display text-white uppercase">
              {isRegisteringWorker ? "Partner Registration" : "Account Access"}
            </h2>
            <p className="text-[10px] text-neutral-500 font-bold tracking-widest uppercase mt-1">
              {isRegisteringWorker ? "Join FixMate as a local professional partner" : "Sign in to access your customized dashboard"}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 transition-colors rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body with scrollable content if fields are long */}
        <div className="overflow-y-auto p-6 space-y-5 flex-1">
          {successMsg && (
            <div className="p-4 border rounded-xl bg-emerald-950/45 border-emerald-800/40 text-emerald-300 flex items-start gap-3">
              <CheckCircle className="w-5 h-5 mt-0.5 shrink-0 text-emerald-400" />
              <div>
                <p className="text-xs font-black uppercase tracking-wider">Pending Registration Approved</p>
                <p className="text-xs text-emerald-400/90 mt-1 leading-relaxed">{successMsg}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 border rounded-xl bg-rose-950/45 border-rose-800/40 text-rose-300 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0 text-rose-400" />
              <p className="text-xs font-bold uppercase tracking-wide leading-relaxed">{error}</p>
            </div>
          )}

          {/* User Type Tab Switcher */}
          {!isRegisteringWorker && !successMsg && (
            <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-black rounded-xl border border-neutral-900">
              <button
                type="button"
                onClick={() => { setUserType('customer'); setError(''); }}
                className={`py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  userType === 'customer' 
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' 
                    : 'text-neutral-500 hover:text-neutral-200'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                Customer
              </button>
              <button
                type="button"
                onClick={() => { setUserType('worker'); setError(''); }}
                className={`py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  userType === 'worker' 
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' 
                    : 'text-neutral-500 hover:text-neutral-200'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                Partner
              </button>
              <button
                type="button"
                onClick={() => { setUserType('admin'); setError(''); }}
                className={`py-2 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  userType === 'admin' 
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' 
                    : 'text-neutral-500 hover:text-neutral-200'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Admin
              </button>
            </div>
          )}

          {/* Customer Login Form */}
          {!isRegisteringWorker && userType === 'customer' && (
            <form onSubmit={handleCustomerLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    required
                    placeholder="Kaushal Gaikwad"
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 text-xs uppercase tracking-wider bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={custMobile}
                    onChange={(e) => setCustMobile(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 text-xs bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                  Email Address <span className="text-neutral-600">(Recommended)</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                  <input
                    type="email"
                    placeholder="kaushalgaikwad810@gmail.com"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 text-xs bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-900/30 flex items-center justify-center gap-2"
              >
                {loading ? "Authenticating..." : "Fast Login / Secure Register"}
              </button>
            </form>
          )}

          {/* Admin Login Form */}
          {!isRegisteringWorker && userType === 'admin' && (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="p-3 bg-indigo-950/25 border border-indigo-900/30 rounded-xl text-[10px] text-indigo-400 uppercase tracking-wider font-bold leading-relaxed">
                Notice: Admin logins are strictly controlled. Only predefined emails listed in the system code are authorized.
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">
                  Predefined Admin Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                  <input
                    type="email"
                    required
                    placeholder="kaushalgaikwad810@gmail.com"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 text-xs bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-900/30"
              >
                {loading ? "Verifying Credentials..." : "Access Admin Console"}
              </button>
            </form>
          )}

          {/* Worker Login / Register Section */}
          {!isRegisteringWorker && userType === 'worker' && (
            <form onSubmit={handleWorkerLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">
                  Registered Email or Phone <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="sanjay@example.com or mobile number"
                    value={workerEmail}
                    onChange={(e) => setWorkerEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 text-xs bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-900/30"
              >
                {loading ? "Logging in..." : "Access Professional Dashboard"}
              </button>

              <div className="text-center pt-2 select-none">
                <span className="text-[10px] text-neutral-500 uppercase tracking-wider font-bold">Want to join FixMate as a partner?</span>{" "}
                <button
                  type="button"
                  onClick={() => { setIsRegisteringWorker(true); setError(''); }}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300 hover:underline font-black uppercase tracking-wider ml-1"
                >
                  Apply Here
                </button>
              </div>
            </form>
          )}

          {/* Worker Registration Form */}
          {isRegisteringWorker && (
            <form onSubmit={handleWorkerRegister} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">
                    Partner Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Mohammad Ali"
                    value={workerName}
                    onChange={(e) => setWorkerName(e.target.value)}
                    className="w-full px-4 py-3 text-xs uppercase tracking-wider bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">
                    Store / Business Name
                  </label>
                  <input
                    type="text"
                    placeholder="Ali AC Services (Optional)"
                    value={workerStoreName}
                    onChange={(e) => setWorkerStoreName(e.target.value)}
                    className="w-full px-4 py-3 text-xs bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="9911223344"
                    value={workerMobile}
                    onChange={(e) => setWorkerMobile(e.target.value)}
                    className="w-full px-4 py-3 text-xs bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="ali@example.com"
                    value={workerEmail}
                    onChange={(e) => setWorkerEmail(e.target.value)}
                    className="w-full px-4 py-3 text-xs bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">
                  Select Primary Service Skill <span className="text-rose-500">*</span>
                </label>
                <select
                  value={workerCategory}
                  onChange={(e) => setWorkerCategory(e.target.value)}
                  className="w-full px-4 py-3 text-xs uppercase tracking-wider bg-black border border-neutral-900 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-black text-white">{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider">
                  Business / Store Full Address <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Shop 5, Evershine Avenue, Vasai East, Maharashtra 401208"
                  value={workerStoreAddress}
                  onChange={(e) => setWorkerStoreAddress(e.target.value)}
                  className="w-full px-4 py-3 text-xs bg-black border border-neutral-900 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                />
              </div>

              {/* Bank details for earnings withdrawal */}
              <div className="border-t border-neutral-900 pt-3 space-y-3">
                <h4 className="text-[10px] font-black text-neutral-400 flex items-center gap-1.5 uppercase tracking-wider">
                  <Landmark className="w-3.5 h-3.5 text-indigo-400" />
                  Bank Details (For Weekly Auto-Earnings Withdrawal)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Bank Name (e.g. ICICI)"
                    value={workerBankName}
                    onChange={(e) => setWorkerBankName(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs bg-black border border-neutral-900 rounded-lg text-white placeholder-neutral-600"
                  />
                  <input
                    type="text"
                    placeholder="Account Number"
                    value={workerBankAcc}
                    onChange={(e) => setWorkerBankAcc(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs bg-black border border-neutral-900 rounded-lg text-white placeholder-neutral-600 font-mono"
                  />
                  <input
                    type="text"
                    placeholder="IFSC Code"
                    value={workerBankIfsc}
                    onChange={(e) => setWorkerBankIfsc(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs bg-black border border-neutral-900 rounded-lg text-white placeholder-neutral-600 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-900/30"
              >
                {loading ? "Registering Partner..." : "Submit Application for Approval"}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => { setIsRegisteringWorker(false); setError(''); }}
                  className="text-[10px] text-neutral-500 hover:text-white uppercase tracking-wider font-black"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
