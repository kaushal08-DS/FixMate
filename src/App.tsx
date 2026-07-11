import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wrench, MapPin, LogIn, LogOut, User, LayoutDashboard, Compass, Shield, Users, Circle, Sparkles, Heart } from 'lucide-react';

import HomeView from './components/HomeView';
import CustomerDashboardView from './components/CustomerDashboardView';
import WorkerDashboardView from './components/WorkerDashboardView';
import AdminDashboardView from './components/AdminDashboardView';
import AuthModal from './components/AuthModal';
import BookingFlowModal from './components/BookingFlowModal';
import AICustomerAssistant from './components/AICustomerAssistant';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [activeView, setActiveView] = useState<'home' | 'customer-dashboard' | 'worker-dashboard' | 'admin-dashboard'>('home');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [bookingCategory, setBookingCategory] = useState<string | null>(null);

  // Initialize session from local storage if exists
  useEffect(() => {
    const saved = localStorage.getItem('fixmate_user_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
        // Direct route to correct dashboard
        if (parsed.role === 'admin') setActiveView('admin-dashboard');
        else if (parsed.role === 'worker') setActiveView('worker-dashboard');
        else if (parsed.role === 'customer') setActiveView('customer-dashboard');
      } catch (e) {
        console.error("Session parse error", e);
      }
    }
  }, []);

  const handleLoginSuccess = (loggedInUser: any) => {
    setUser(loggedInUser);
    localStorage.setItem('fixmate_user_session', JSON.stringify(loggedInUser));
    setShowAuthModal(false);

    // Direct user to appropriate view
    if (loggedInUser.role === 'admin') {
      setActiveView('admin-dashboard');
    } else if (loggedInUser.role === 'worker') {
      setActiveView('worker-dashboard');
    } else {
      setActiveView('customer-dashboard');
      // If user was attempting to book, open the booking flow immediately
      if (bookingCategory) {
        // Keeps bookingCategory active, which will trigger the BookingFlowModal
      }
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('fixmate_user_session');
    setActiveView('home');
    setBookingCategory(null);
  };

  const handleSelectCategory = (category: string) => {
    if (!user) {
      setBookingCategory(category);
      setShowAuthModal(true);
    } else if (user.role === 'customer') {
      setBookingCategory(category);
    } else {
      // Worker or Admin trying to book - give alert or do nothing
      alert("Please log in as a Customer to book repairs.");
    }
  };

  const handleRefreshUser = (updatedUser: any) => {
    setUser(updatedUser);
    localStorage.setItem('fixmate_user_session', JSON.stringify(updatedUser));
  };

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white" id="app-root">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#050505]/90 backdrop-blur-md border-b border-neutral-900 px-6 py-4" id="main-header">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo */}
          <div 
            onClick={() => setActiveView('home')} 
            className="flex items-center gap-2.5 cursor-pointer group select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-all duration-200">
              <Wrench className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <span className="text-sm font-black font-display text-white tracking-tighter uppercase block leading-tight">FixMate</span>
              <span className="text-[9px] text-neutral-500 font-bold tracking-widest uppercase block mt-0.5">Home Repairs</span>
            </div>
          </div>

          {/* Location details */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-900/40 border border-neutral-800/80 text-xs text-neutral-400 select-none">
            <MapPin className="w-3.5 h-3.5 text-indigo-500" />
            <span>Operational Area: <strong className="text-neutral-100">Virar, Mumbai</strong></span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 fill-emerald-400 ml-1.5 animate-pulse"></span>
          </div>

          {/* Menu Buttons & Profile */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveView('home')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                activeView === 'home'
                  ? 'bg-neutral-900 text-white border border-neutral-800'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-indigo-400" />
              Explore
            </button>

            {user && (
              <button
                onClick={() => {
                  if (user.role === 'admin') setActiveView('admin-dashboard');
                  else if (user.role === 'worker') setActiveView('worker-dashboard');
                  else setActiveView('customer-dashboard');
                }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  activeView !== 'home'
                    ? 'bg-neutral-900 text-white border border-neutral-800'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
                Dashboard
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-2.5 border-l border-neutral-900 pl-3">
                <div className="hidden sm:block text-right select-none">
                  <span className="text-xs font-black text-white block uppercase tracking-tight">{user.name}</span>
                  <span className="text-[9px] text-neutral-500 block uppercase tracking-widest font-bold mt-0.5">{user.role}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg bg-neutral-900 hover:bg-neutral-850 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setBookingCategory(null); setShowAuthModal(true); }}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-[10px] uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/25 transition-all flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                Login / Register
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8" id="main-content-layout">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {activeView === 'home' && (
              <HomeView
                user={user}
                onSelectCategory={handleSelectCategory}
                onOpenAuth={() => { setBookingCategory(null); setShowAuthModal(true); }}
                onLogout={handleLogout}
              />
            )}

            {activeView === 'customer-dashboard' && user && (
              <CustomerDashboardView
                user={user}
                onRefreshUser={handleRefreshUser}
              />
            )}

            {activeView === 'worker-dashboard' && user && (
              <WorkerDashboardView
                worker={user}
                onRefreshWorker={handleRefreshUser}
              />
            )}

            {activeView === 'admin-dashboard' && user && (
              <AdminDashboardView
                user={user}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Premium Minimalist Footer */}
      <footer className="border-t border-neutral-900 bg-[#050505] px-6 py-12 mt-20 shrink-0" id="main-footer">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white">
                <Wrench className="w-4 h-4" />
              </div>
              <span className="text-sm font-black font-display text-white tracking-tighter uppercase">FixMate</span>
            </div>
            <p className="text-xs text-neutral-500 leading-relaxed max-w-xs">
              FixMate is the premium home services network serving local regions with zero upfront pricing policies, verified technicians, and direct digital QR payments.
            </p>
          </div>

          <div className="space-y-3.5">
            <h4 className="text-[10px] font-black text-white uppercase tracking-wider font-display">Coverage Cities</h4>
            <ul className="space-y-2 text-xs text-neutral-500">
              <li className="flex items-center gap-1.5"><span className="text-indigo-500">▪</span> Virar West & East</li>
              <li className="flex items-center gap-1.5"><span className="text-indigo-500">▪</span> Bolinj & Global City</li>
              <li className="flex items-center gap-1.5"><span className="text-indigo-500">▪</span> Nallasopara & Vasai</li>
              <li className="flex items-center gap-1.5"><span className="text-indigo-500">▪</span> Palghar & Mumbai Suburbs</li>
            </ul>
          </div>

          <div className="space-y-3.5">
            <h4 className="text-[10px] font-black text-white uppercase tracking-wider font-display">Company Policies</h4>
            <ul className="space-y-2 text-xs text-neutral-500">
              <li className="flex items-center gap-1.5"><span className="text-indigo-500">▪</span> Zero-Upfront Pricing Policy</li>
              <li className="flex items-center gap-1.5"><span className="text-indigo-500">▪</span> Certified Partner Code of Conduct</li>
              <li className="flex items-center gap-1.5"><span className="text-indigo-500">▪</span> 100% Satisfaction Guarantee</li>
              <li className="flex items-center gap-1.5"><span className="text-indigo-500">▪</span> Secure Direct UPI Settlements</li>
            </ul>
          </div>

          <div className="space-y-3.5">
            <h4 className="text-[10px] font-black text-white uppercase tracking-wider font-display">Platform Telemetry</h4>
            <div className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-900 space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-neutral-500 font-medium">Active Partners</span>
                <span className="text-emerald-400 font-extrabold font-mono uppercase tracking-tight">68 Online</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-neutral-500 font-medium">System State</span>
                <span className="text-emerald-400 font-extrabold flex items-center gap-1 text-[10px] uppercase tracking-tight">
                  <Circle className="w-1.5 h-1.5 fill-emerald-400 animate-pulse text-emerald-400" /> Live & Protected
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-neutral-900 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-neutral-600">
          <p>© {new Date().getFullYear()} FixMate Technologies Private Limited. All Rights Reserved.</p>
          <p className="flex items-center gap-1 text-[11px]">
            Designed and scaled for India with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </p>
        </div>
      </footer>

      {/* Modular Modals & Assistants overlay */}
      <AICustomerAssistant user={user} />

      <AnimatePresence>
        {showAuthModal && (
          <AuthModal
            isOpen={true}
            onClose={() => { setShowAuthModal(false); setBookingCategory(null); }}
            onAuthSuccess={(token, u) => handleLoginSuccess(u)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {bookingCategory && user && user.role === 'customer' && (
          <BookingFlowModal
            isOpen={true}
            category={bookingCategory}
            user={user}
            onClose={() => setBookingCategory(null)}
            onBookingSuccess={() => {
              setBookingCategory(null);
              setActiveView('customer-dashboard');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
