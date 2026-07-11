import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Flame, ShieldCheck, Users, Clock, Award, Star, ArrowRight, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';

interface HomeViewProps {
  user: any;
  onSelectCategory: (category: string) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

const CATEGORIES = [
  { name: "Plumber", icon: "💧", count: "12 active", desc: "Leaky pipes, basin setup & tap repairs" },
  { name: "Electrician", icon: "⚡", count: "18 active", desc: "Short circuits, wiring & fuse diagnostics" },
  { name: "AC Repair", icon: "❄️", count: "9 active", desc: "Gas refilling, deep filter servicing & cooling" },
  { name: "Carpenter", icon: "🪚", count: "8 active", desc: "Furniture assembly & door alignment" },
  { name: "Painter", icon: "🎨", count: "11 active", desc: "Waterproofing & accent wall coating" },
  { name: "House Cleaning", icon: "🧹", count: "14 active", desc: "Deep kitchen & overall apartment wash" },
  { name: "CCTV Installation", icon: "🛡️", count: "6 active", desc: "Security camera configuration & wiring" },
  { name: "Pest Control", icon: "🐜", count: "7 active", desc: "Termite eradication & sanitization" }
];

const FAQS = [
  { q: "Why is there no fixed price listed before booking?", a: "Every household repair is unique. Upfront fixed price tables often lead to hidden surcharge arguments during service visits. With FixMate, you describe your exact problem, your local approved partner performs the precise repair, and you scan a dynamic QR code generated based on actual labor/parts used. Safe and transparent." },
  { q: "How do I know the worker is safe and trustworthy?", a: "Every worker partner undergoes strict visual address checks and manual profile approval by the Admin. Only high-quality local professionals with active service licenses are visible in listings." },
  { q: "How does the Emergency 30-minute service work?", a: "When you select emergency service, matching nearby partners receive high-priority alarm alerts. An automatic, standardized priority charge (₹75 to ₹300 depending on timeline) is added directly to the invoice for quick dispatch." },
  { q: "What cities do you support?", a: "Our current primary operational launch is in Virar, Vasai, and Nallasopara, with active rollout happening across Mumbai, Pune, and Bangalore." }
];

export default function HomeView({ user, onSelectCategory, onOpenAuth, onLogout }: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCategories, setFilteredCategories] = useState(CATEGORIES);
  const [realReviews, setRealReviews] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch('/api/bookings');
        if (response.ok) {
          const bookings = await response.json();
          const reviews = bookings
            .filter((b: any) => b.rating !== undefined && b.reviewText && b.reviewText.trim())
            .map((b: any) => ({
              name: b.customerName,
              role: `Resident, ${b.address?.split(',')[1]?.trim() || 'Virar West'}`,
              rating: b.rating,
              comment: b.reviewText,
              date: b.reviewDate ? new Date(b.reviewDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Recent'
            }));
          setRealReviews(reviews);
        }
      } catch (error) {
        console.error("Error loading real reviews:", error);
      } finally {
        setLoadingReviews(false);
      }
    };
    fetchReviews();
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q) {
      setFilteredCategories(CATEGORIES);
    } else {
      setFilteredCategories(
        CATEGORIES.filter(cat => 
          cat.name.toLowerCase().includes(q.toLowerCase()) || 
          cat.desc.toLowerCase().includes(q.toLowerCase())
        )
      );
    }
  };

  return (
    <div className="space-y-16" id="home-view-container">
      {/* Hero Section */}
      <section className="relative px-6 py-24 text-center rounded-3xl overflow-hidden border border-neutral-900 bg-gradient-to-b from-[#050505] via-neutral-950 to-[#050505]" id="hero-section">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/30 via-transparent to-transparent"></div>
        
        <div className="relative max-w-3xl mx-auto space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/40 border border-indigo-800/30 text-[10px] font-black text-indigo-400 tracking-wider uppercase"
          >
            <SparklesIcon className="w-3.5 h-3.5 animate-pulse text-indigo-400" />
            Premium Local On-Demand Platform
          </motion.div>
 
          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-black tracking-tighter font-display text-white leading-tight uppercase"
          >
            Your Local Home Services, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-white">
              Simplified & Secure.
            </span>
          </motion.h1>
 
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto leading-relaxed uppercase tracking-wide"
          >
            Connect with verified local mechanics, plumbers, and technicians. Zero upfront pricing. Scan and pay via dynamic QR code only after 100% job satisfaction.
          </motion.p>
 
          {/* Search bar */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="max-w-md mx-auto relative mt-6"
          >
            <div className="relative flex items-center bg-black border border-neutral-900 rounded-2xl overflow-hidden focus-within:border-indigo-500 transition-colors shadow-2xl">
              <Search className="w-5 h-5 ml-4 text-neutral-500 shrink-0" />
              <input
                type="text"
                placeholder="Search Plumber, Electrician, AC Repair, Basin leak..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-3 pr-4 py-4 text-xs bg-transparent text-white placeholder-neutral-500 focus:outline-none uppercase tracking-wide font-medium"
              />
            </div>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              <span className="text-[10px] text-neutral-500 self-center uppercase font-bold tracking-wider">Popular:</span>
              <button onClick={() => { setSearchQuery('Plumber'); setFilteredCategories(CATEGORIES.filter(c => c.name === 'Plumber')); }} className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 text-[10px] font-bold uppercase tracking-wider hover:text-white transition-colors">💧 Water Leaking</button>
              <button onClick={() => { setSearchQuery('AC Repair'); setFilteredCategories(CATEGORIES.filter(c => c.name === 'AC Repair')); }} className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 text-[10px] font-bold uppercase tracking-wider hover:text-white transition-colors">❄️ AC Cooling</button>
              <button onClick={() => { setSearchQuery('Electrician'); setFilteredCategories(CATEGORIES.filter(c => c.name === 'Electrician')); }} className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 text-[10px] font-bold uppercase tracking-wider hover:text-white transition-colors">⚡ Short Circuit</button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Emergency Spotlight banner */}
      <section className="px-6 py-6 rounded-2xl bg-gradient-to-r from-orange-950/20 via-neutral-900/40 to-[#050505] border border-orange-900/30 flex flex-col md:flex-row items-center justify-between gap-4" id="emergency-banner">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-orange-600/10 border border-orange-500/25 rounded-xl text-orange-400 animate-pulse">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-xs text-orange-500 tracking-wider uppercase font-display flex items-center gap-1">
              Active Urgent Dispatch Spotlight
            </h3>
            <p className="text-[11px] text-neutral-400 uppercase tracking-wide mt-1 leading-relaxed">
              Experiencing a major leak, pipe burst, or fuse spark? Request urgent dispatch in Virar within 30 minutes!
            </p>
          </div>
        </div>
        <button
          onClick={() => onSelectCategory('Plumber')}
          className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-black text-[10px] uppercase tracking-wider rounded-xl shadow-lg shadow-orange-600/15 transition-all shrink-0"
        >
          Book Emergency Plumber
        </button>
      </section>

      {/* Categories Grid */}
      <section className="space-y-6" id="categories-grid-section">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
          <div>
            <h2 className="text-2xl font-black tracking-tighter uppercase font-display text-white">Select Service Skill</h2>
            <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold mt-1">Book certified and verified professionals in Virar West & East</p>
          </div>
          {searchQuery && (
            <button 
              onClick={() => { setSearchQuery(''); setFilteredCategories(CATEGORIES); }}
              className="text-xs text-indigo-400 hover:underline uppercase tracking-wider font-bold"
            >
              Clear filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4" id="categories-grid">
          {filteredCategories.map((cat, idx) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              onClick={() => onSelectCategory(cat.name)}
              className="group cursor-pointer p-6 bg-[#09090b] hover:bg-neutral-900 border border-neutral-900 hover:border-neutral-800 rounded-2xl transition-all duration-200 hover:-translate-y-1.5 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl filter drop-shadow-[0_4px_12px_rgba(255,255,255,0.05)]">{cat.icon}</span>
                <span className="text-[9px] font-black text-indigo-400 bg-indigo-950/45 border border-indigo-900/35 px-2 py-0.5 rounded-full uppercase tracking-widest">{cat.count}</span>
              </div>
              <h3 className="text-sm font-black text-white mt-5 font-display uppercase tracking-tight group-hover:text-indigo-400 transition-colors">{cat.name}</h3>
              <p className="text-xs text-neutral-500 mt-2 leading-relaxed line-clamp-2 uppercase tracking-wide text-[11px]">{cat.desc}</p>
              
              <div className="flex items-center text-[9px] text-indigo-400 font-black tracking-wider uppercase mt-5 opacity-0 group-hover:opacity-100 transition-all duration-150">
                Book Expert <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
              </div>
            </motion.div>
          ))}
          {filteredCategories.length === 0 && (
            <div className="col-span-full py-16 text-center text-neutral-500 text-xs uppercase tracking-wider font-bold">
              No service skills match your search. Try "Plumber", "AC", or "Electrician".
            </div>
          )}
        </div>
      </section>

      {/* Trust & Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6" id="trust-features">
        <div className="p-6 rounded-2xl border border-neutral-900 bg-[#09090b] space-y-4">
          <ShieldCheck className="w-8 h-8 text-indigo-400" />
          <h3 className="font-black text-sm text-white font-display uppercase tracking-tight">Approved Technicians</h3>
          <p className="text-xs text-neutral-500 leading-relaxed uppercase tracking-wide text-[11px]">
            Every technician is manually verified and active only after strict Admin approval. No raw, unverified listings are permitted on our platform.
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-neutral-900 bg-[#09090b] space-y-4">
          <Clock className="w-8 h-8 text-indigo-400" />
          <h3 className="font-black text-sm text-white font-display uppercase tracking-tight">Punctual & Localized</h3>
          <p className="text-xs text-neutral-500 leading-relaxed uppercase tracking-wide text-[11px]">
            We prioritize local partners who live near Virar West, Bolinj, Global City, and Vasai to ensure rapid dispatch and zero transit delays.
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-neutral-900 bg-[#09090b] space-y-4">
          <Star className="w-8 h-8 text-indigo-400" />
          <h3 className="font-black text-sm text-white font-display uppercase tracking-tight">Satisfaction QR Payment</h3>
          <p className="text-xs text-neutral-500 leading-relaxed uppercase tracking-wide text-[11px]">
            Our unique flow allows payment only after completion of work. Simply scan the dynamic checkout QR code presented on the technician's mobile.
          </p>
        </div>
      </section>

      {/* Customer Reviews Spotlight */}
      <section className="space-y-6" id="reviews-section">
        <div>
          <h2 className="text-2xl font-black tracking-tighter uppercase font-display text-white">Client Satisfaction Stories</h2>
          <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold mt-1">Real service experiences from residents in your local neighborhood</p>
        </div>
        {realReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {realReviews.map((rev, idx) => (
              <div key={idx} className="p-6 bg-[#09090b] border border-neutral-900 rounded-2xl space-y-4 relative flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-0.5">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed italic">"{rev.comment}"</p>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-neutral-900 mt-4 text-[10px]">
                  <div>
                    <span className="font-black text-white block uppercase tracking-tight">{rev.name}</span>
                    <span className="text-neutral-500 uppercase tracking-wide text-[9px] font-bold mt-0.5">{rev.role}</span>
                  </div>
                  <span className="text-neutral-600 font-mono text-[9px] font-bold uppercase">{rev.date}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-[#09090b] border border-neutral-900 rounded-2xl max-w-md mx-auto space-y-3">
            <div className="inline-flex p-3 bg-indigo-950/20 border border-indigo-900/30 rounded-xl text-indigo-400">
              <Star className="w-5 h-5 fill-indigo-400/25" />
            </div>
            <h3 className="font-black text-xs uppercase text-neutral-300 tracking-wider">No reviews available yet</h3>
            <p className="text-[10px] text-neutral-500 uppercase tracking-wide leading-relaxed">
              Reviews and customer ratings appear here in real-time only after verified local repair bookings are completed.
            </p>
          </div>
        )}
      </section>

      {/* FAQ Accordion */}
      <section className="p-8 rounded-3xl bg-[#09090b] border border-neutral-900 space-y-8" id="faq-section">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <HelpCircle className="w-7 h-7 text-indigo-500 mx-auto" />
          <h2 className="text-2xl font-black tracking-tighter uppercase font-display text-white">Frequently Asked Questions</h2>
          <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">Everything you need to know about our FixMate local service workflow</p>
        </div>

        <div className="max-w-2xl mx-auto divide-y divide-neutral-900">
          {FAQS.map((faq, i) => (
            <div key={i} className="py-5 space-y-2">
              <h3 className="font-black text-xs text-neutral-200 flex items-center gap-2 font-display uppercase tracking-tight">
                <span className="text-indigo-400">Q.</span> {faq.q}
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed pl-5 uppercase tracking-wide text-[11px]">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Partner Banner CTA */}
      <section className="p-8 rounded-3xl bg-gradient-to-r from-indigo-950/25 via-neutral-900/45 to-[#050505] border border-indigo-900/25 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6" id="partner-banner">
        <div className="space-y-2 text-center sm:text-left">
          <h3 className="text-xl font-black tracking-tighter uppercase font-display text-white">Are you a Skilled Professional?</h3>
          <p className="text-xs text-neutral-400 max-w-lg leading-relaxed uppercase tracking-wide text-[11px]">
            Join FixMate to receive verified leads directly on your phone, enjoy premium rankings, automated emergency bonuses, and quick weekly earnings withdrawals directly into your bank.
          </p>
        </div>
        <button
          onClick={onOpenAuth}
          className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-[10px] uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/25 transition-all shrink-0 flex items-center gap-1.5"
        >
          Partner Application <ChevronRight className="w-4 h-4 text-white" />
        </button>
      </section>
    </div>
  );
}

function SparklesIcon(props: React.SVGProps<SVGSVGElement>) {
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
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="m5 3 1 2.5L8.5 6 6 7 5 9.5 4 7 1.5 6 4 5.5 5 3Z" />
      <path d="m19 17 1 2.5 2.5.5-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5Z" />
    </svg>
  );
}
