import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, MapPin, FileText, Image as ImageIcon, Sparkles, AlertCircle, ShieldAlert, CheckCircle, Flame, Plus, Trash2 } from 'lucide-react';

interface BookingFlowModalProps {
  isOpen: boolean;
  category: string;
  user: any;
  onClose: () => void;
  onBookingSuccess: () => void;
}

const CATEGORY_PRESETS: Record<string, { title: string; url: string }[]> = {
  "Plumber": [
    { title: "Leaky Pipe", url: "https://images.unsplash.com/photo-1581244904342-ee54570bc10b?auto=format&fit=crop&q=80&w=400" },
    { title: "Sink Leak", url: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&q=80&w=400" },
    { title: "Dripping Tap", url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=400" }
  ],
  "Electrician": [
    { title: "Short Circuit", url: "https://images.unsplash.com/photo-1558211583-d26f610c1eb1?auto=format&fit=crop&q=80&w=400" },
    { title: "Burnt Fuse", url: "https://images.unsplash.com/photo-1621905252507-b354bc25edac?auto=format&fit=crop&q=80&w=400" },
    { title: "Loose Wiring", url: "https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?auto=format&fit=crop&q=80&w=400" }
  ],
  "AC Repair": [
    { title: "AC Ice Frost", url: "https://images.unsplash.com/photo-1527018601619-a508a2be00cd?auto=format&fit=crop&q=80&w=400" },
    { title: "Dirty AC Filter", url: "https://images.unsplash.com/photo-1581094288338-2314dddb7eed?auto=format&fit=crop&q=80&w=400" },
    { title: "AC Compressor block", url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400" }
  ],
  "Carpenter": [
    { title: "Broken Wooden Leg", url: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=400" },
    { title: "Cabinet Alignment", url: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&q=80&w=400" },
    { title: "Door Latch Fault", url: "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&q=80&w=400" }
  ],
  "Painter": [
    { title: "Damp Wallpaper", url: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&q=80&w=400" },
    { title: "Wall Crack Line", url: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=400" }
  ],
  "House Cleaning": [
    { title: "Kitchen Greasy Wall", url: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=400" },
    { title: "Stained Tile Corners", url: "https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=400" }
  ]
};

const FALLBACK_PRESETS = [
  { title: "Faulty Component", url: "https://images.unsplash.com/photo-1581094288338-2314dddb7eed?auto=format&fit=crop&q=80&w=400" },
  { title: "Structural Crack", url: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=400" }
];

export default function BookingFlowModal({ isOpen, category, user, onClose, onBookingSuccess }: BookingFlowModalProps) {
  const [step, setStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(user?.addresses?.[0]?.details || 'Bolinj, Virar West, Maharashtra 401303');
  const [newAddress, setNewAddress] = useState('');
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('10:00 - 12:00 (Morning)');
  const [problemDescription, setProblemDescription] = useState('');
  const [simulatedPhotos, setSimulatedPhotos] = useState<string[]>([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [emergencyOption, setEmergencyOption] = useState<'NONE' | '30_MIN' | '1_HOUR' | '2_HOUR'>('NONE');

  // AI Diagnostic State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [aiError, setAiError] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Automatically trigger AI diagnostic on step 3
  useEffect(() => {
    if (step === 3 && isOpen) {
      runAIDiagnostic();
    }
  }, [step, isOpen]);

  const runAIDiagnostic = async () => {
    setAiLoading(true);
    setAiError('');
    setAiAnalysis(null);

    try {
      const response = await fetch('/api/ai/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          problemDescription, 
          category,
          photoUrls: simulatedPhotos 
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI request failed');
      setAiAnalysis(data.aiAnalysis);
    } catch (err: any) {
      setAiError('Failed to generate AI analysis. Running local estimation.');
      // Local rule-based backup estimation
      setAiAnalysis({
        predictedIssue: problemDescription.trim() ? `Standard ${category} Repair` : `Inspection of ${category}`,
        complexity: "MEDIUM",
        toolsNeeded: ["Screwdriver kit", "Multitester", "Electrical insulation tape"],
        estimatedDuration: "1 hour",
        difficultyJustification: problemDescription.trim() 
          ? "Requires visual verification. The on-site professional will evaluate core points."
          : "No details provided. The assigned professional will carry standard inspection instruments.",
        suggestedEmergencyCharge: emergencyOption !== 'NONE' ? 150 : 0
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleCreateBooking = async () => {
    setLoading(true);
    setError('');

    if (!selectedAddress) {
      setError('Please select or specify a service address.');
      setLoading(false);
      return;
    }
    if (!date) {
      setError('Please select a preferred date.');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        category,
        customerName: user?.name || "Kaushal Gaikwad",
        customerPhone: user?.mobile || "9876543210",
        customerEmail: user?.email || "kaushalgaikwad810@gmail.com",
        address: selectedAddress,
        date,
        time: timeSlot.split(' ')[0],
        problemDescription: problemDescription || "",
        emergencyOption,
        photoUrl: simulatedPhotos[0] || "",
        photoUrls: simulatedPhotos
      };

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to submit request');

      onBookingSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" id="booking-modal-overlay">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="relative w-full max-w-xl overflow-hidden bg-[#09090b] border border-neutral-900 rounded-2xl shadow-2xl text-slate-100 flex flex-col max-h-[92vh]"
        id="booking-flow"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-900">
          <div>
            <h2 className="text-lg font-black uppercase tracking-tight font-display text-white">
              Book {category} Expert
            </h2>
            <p className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider mt-1">
              Zero upfront fees • Professional partner assigned instantly
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 transition-colors rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Steps Tracker */}
        <div className="px-6 py-3 bg-black border-b border-neutral-900 flex justify-between items-center text-[9px] font-black uppercase tracking-wider text-neutral-500">
          <span className={`${step >= 1 ? 'text-indigo-400 font-black' : ''}`}>1. Address & Slot</span>
          <span className="text-neutral-800">➔</span>
          <span className={`${step >= 2 ? 'text-indigo-400 font-black' : ''}`}>2. Job Description</span>
          <span className="text-neutral-800">➔</span>
          <span className={`${step >= 3 ? 'text-indigo-400 font-black' : ''}`}>3. AI Diagnostic & Confirm</span>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-3 border rounded-xl bg-rose-950/40 border-rose-800/50 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              {/* Address Picker */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-indigo-400" />
                  Service Address
                </label>
                
                {user?.addresses?.map((addr: any) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => { setSelectedAddress(addr.details); setIsAddingAddress(false); }}
                    className={`w-full text-left p-4 rounded-xl border transition-all text-xs flex items-center justify-between ${
                      selectedAddress === addr.details && !isAddingAddress
                        ? 'border-indigo-600 bg-indigo-950/20 text-white'
                        : 'border-neutral-900 bg-black text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    <div>
                      <span className="font-bold block mb-1 text-slate-200 uppercase text-[10px] tracking-wider">{addr.tag}</span>
                      <span className="leading-relaxed block text-[11px] text-slate-400">{addr.details}</span>
                    </div>
                    {selectedAddress === addr.details && !isAddingAddress && (
                      <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0 ml-2 animate-bounce" />
                    )}
                  </button>
                ))}

                {!isAddingAddress ? (
                  <button
                    type="button"
                    onClick={() => setIsAddingAddress(true)}
                    className="text-[10px] uppercase tracking-wider text-indigo-400 hover:text-indigo-300 font-black mt-1.5 inline-block"
                  >
                    + Add New Address
                  </button>
                ) : (
                  <div className="p-4 bg-black border border-neutral-900 rounded-xl space-y-2.5">
                    <input
                      type="text"
                      placeholder="Enter full address details (House/Flat, Landmark, Road)"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-indigo-500/50"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (newAddress.trim()) {
                            setSelectedAddress(newAddress);
                            setIsAddingAddress(false);
                          }
                        }}
                        className="px-3.5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white text-[10px] font-black uppercase tracking-wider rounded-md"
                      >
                        Use This Address
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddingAddress(false)}
                        className="px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-400 text-[10px] font-black uppercase tracking-wider rounded-md"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Date & Time picker */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-indigo-400" />
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-3 text-xs rounded-xl bg-black border border-neutral-900 text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    Preferred Time Window
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-4 py-3 text-xs rounded-xl bg-black border border-neutral-900 text-white focus:outline-none focus:border-indigo-500/50"
                  >
                    <option value="08:00 - 10:00 (Early Morning)">08:00 AM - 10:00 AM</option>
                    <option value="10:00 - 12:00 (Morning)">10:00 AM - 12:00 PM (Morning)</option>
                    <option value="12:00 - 15:00 (Afternoon)">12:00 PM - 03:00 PM (Afternoon)</option>
                    <option value="15:00 - 18:00 (Late Afternoon)">03:00 PM - 06:00 PM</option>
                    <option value="18:00 - 21:00 (Evening)">06:00 PM - 09:00 PM (Evening)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              {/* Problem Description with Example */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    Describe your problem (Optional)
                  </label>
                  <span className="text-[9px] font-mono text-neutral-500 uppercase">Skip if you wish</span>
                </div>
                <textarea
                  rows={4}
                  placeholder="Example: My kitchen sink drainage has been leaking continuously for two days. Water is dripping slowly under the cabinet and I think the main connector pipe is cracked or damaged..."
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  className="w-full px-4 py-3 text-xs rounded-xl bg-black border border-neutral-900 text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500/50 resize-none leading-relaxed"
                />
              </div>

              {/* Optional Photo Attachment Link */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-indigo-400" />
                  Attach Fault/Problem Photos (Optional)
                </label>

                {/* Attached photos list */}
                {simulatedPhotos.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 bg-black rounded-xl border border-neutral-900">
                    {simulatedPhotos.map((url, idx) => (
                      <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden border border-neutral-800 shrink-0">
                        <img src={url} alt="attached fault" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <button
                          type="button"
                          onClick={() => setSimulatedPhotos(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 text-rose-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Presets based on Category */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider">Tap presets to simulate visual attachment:</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(CATEGORY_PRESETS[category] || FALLBACK_PRESETS).map((preset, idx) => {
                      const isAttached = simulatedPhotos.includes(preset.url);
                      return (
                        <button
                          type="button"
                          key={idx}
                          onClick={() => {
                            if (isAttached) {
                              setSimulatedPhotos(prev => prev.filter(u => u !== preset.url));
                            } else {
                              setSimulatedPhotos(prev => [...prev, preset.url]);
                            }
                          }}
                          className={`p-1.5 rounded-lg border text-left transition-all flex flex-col justify-between h-20 ${
                            isAttached 
                              ? 'border-indigo-600 bg-indigo-950/20' 
                              : 'border-neutral-900 bg-black hover:border-neutral-800'
                          }`}
                        >
                          <div className="w-full h-10 rounded overflow-hidden">
                            <img src={preset.url} alt={preset.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <span className="text-[8px] font-black uppercase text-neutral-400 truncate mt-1 block leading-tight">{preset.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Photo URL Input */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Or paste any custom image URL..."
                    value={photoUrlInput}
                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                    className="w-full px-4 py-2.5 text-xs rounded-xl bg-black border border-neutral-900 text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500/50"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (photoUrlInput.trim() && photoUrlInput.startsWith('http')) {
                        if (!simulatedPhotos.includes(photoUrlInput.trim())) {
                          setSimulatedPhotos(prev => [...prev, photoUrlInput.trim()]);
                        }
                        setPhotoUrlInput('');
                      }
                    }}
                    className="p-2.5 bg-neutral-900 hover:bg-neutral-800 text-indigo-400 rounded-xl border border-neutral-850 flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Emergency Level Switcher */}
              <div className="space-y-2 border-t border-neutral-900/60 pt-4">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
                  Need Emergency Express Visit?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setEmergencyOption('NONE')}
                    className={`py-2 px-3 text-xs rounded-xl border text-center transition-all font-bold uppercase tracking-wider ${
                      emergencyOption === 'NONE'
                        ? 'border-indigo-600 bg-indigo-950/20 text-indigo-400 shadow-md'
                        : 'border-neutral-900 bg-black text-neutral-500 hover:text-slate-300'
                    }`}
                  >
                    No (Standard)
                    <span className="block text-[8px] font-mono text-neutral-500 mt-0.5">Regular slots</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEmergencyOption('30_MIN')}
                    className={`py-2 px-3 text-xs rounded-xl border text-center transition-all font-bold uppercase tracking-wider ${
                      emergencyOption === '30_MIN'
                        ? 'border-orange-600 bg-orange-950/30 text-orange-400 shadow-md animate-pulse'
                        : 'border-neutral-900 bg-black text-neutral-500 hover:text-slate-300'
                    }`}
                  >
                    In 30 Mins
                    <span className="block text-[8px] font-mono text-orange-500/80 mt-0.5">+ ₹300 fee</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEmergencyOption('1_HOUR')}
                    className={`py-2 px-3 text-xs rounded-xl border text-center transition-all font-bold uppercase tracking-wider ${
                      emergencyOption === '1_HOUR'
                        ? 'border-orange-600 bg-orange-950/30 text-orange-400 shadow-md'
                        : 'border-neutral-900 bg-black text-neutral-500 hover:text-slate-300'
                    }`}
                  >
                    In 1 Hour
                    <span className="block text-[8px] font-mono text-orange-500/80 mt-0.5">+ ₹150 fee</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEmergencyOption('2_HOUR')}
                    className={`py-2 px-3 text-xs rounded-xl border text-center transition-all font-bold uppercase tracking-wider ${
                      emergencyOption === '2_HOUR'
                        ? 'border-orange-600 bg-orange-950/30 text-orange-400 shadow-md'
                        : 'border-neutral-900 bg-black text-neutral-500 hover:text-slate-300'
                    }`}
                  >
                    In 2 Hours
                    <span className="block text-[8px] font-mono text-orange-500/80 mt-0.5">+ ₹75 fee</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              {/* AI Diagnostic Section */}
              <div className="p-4 bg-black rounded-2xl border border-neutral-900 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                    <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-200">FixMate AI Smart Diagnostic</h3>
                  </div>
                  {!aiAnalysis && !aiLoading && (
                    <button
                      type="button"
                      onClick={runAIDiagnostic}
                      className="px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white flex items-center gap-1 transition-all shadow-md"
                    >
                      <Sparkles className="w-3 h-3" />
                      Run Diagnostic
                    </button>
                  )}
                </div>

                {aiLoading && (
                  <div className="py-6 flex flex-col items-center justify-center space-y-2">
                    <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider">Gemini model analyzing fault description...</p>
                  </div>
                )}

                {aiError && (
                  <p className="text-[10px] text-rose-400 flex items-center gap-1 font-mono uppercase">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {aiError}
                  </p>
                )}

                {aiAnalysis && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-3.5 text-xs"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-900">
                        <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">PREDICTED ISSUE</span>
                        <span className="font-bold text-slate-200 mt-1 block uppercase text-[11px]">{aiAnalysis.predictedIssue}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-900">
                        <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">REPAIR COMPLEXITY</span>
                        <span className={`font-black mt-1 block uppercase text-[11px] ${
                          aiAnalysis.complexity === 'HIGH' ? 'text-rose-400' : aiAnalysis.complexity === 'MEDIUM' ? 'text-amber-400' : 'text-emerald-400'
                        }`}>{aiAnalysis.complexity}</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-neutral-900/60 border border-neutral-900">
                      <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">AI DIAGNOSIS JUSTIFICATION</span>
                      <p className="text-slate-300 text-xs mt-1.5 leading-relaxed">{aiAnalysis.difficultyJustification}</p>
                    </div>

                    <div>
                      <span className="text-[9px] font-black text-neutral-500 block mb-2 uppercase tracking-wider">Required Expert Tools to be Carried</span>
                      <div className="flex flex-wrap gap-1.5">
                        {aiAnalysis.toolsNeeded?.map((tool: string, idx: number) => (
                          <span key={idx} className="px-2.5 py-1 rounded bg-neutral-900 border border-neutral-800 text-slate-300 font-mono text-[9px] uppercase tracking-wider">
                            🔧 {tool}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[9px] text-neutral-500 border-t border-neutral-900 pt-3 font-mono uppercase tracking-wider">
                      <span>EST. RESOLUTION: <strong className="text-slate-200 font-black">{aiAnalysis.estimatedDuration}</strong></span>
                      <span>SUGGESTED PRIORITY FEE: <strong className="text-slate-200 font-black">₹{aiAnalysis.suggestedEmergencyCharge}</strong></span>
                    </div>
                  </motion.div>
                )}

                {!aiAnalysis && !aiLoading && (
                  <p className="text-neutral-500 text-[10px] leading-relaxed text-center py-1 uppercase tracking-wider font-mono">
                    Click "Run Diagnostic" to let Gemini AI scan your description, predict the exact issue, estimate repair complexity, and prepare the assigned mechanic with the exact tools list!
                  </p>
                )}
              </div>

              {/* No Upfront Pricing Disclaimer */}
              <div className="p-3.5 bg-amber-950/15 border border-amber-900/40 rounded-xl flex items-start gap-2.5 text-xs text-amber-400">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-black uppercase tracking-wider text-[10px]">Zero Upfront Pricing Policy</p>
                  <p className="text-[11px] text-amber-400/90 leading-relaxed">
                    To guarantee absolute fairness, FixMate never shows rigid estimates. Our verified technician will arrive, inspect the exact issue, perform the repair, and then present a dynamic UPI QR Code on their phone for instant scanning.
                  </p>
                </div>
              </div>

              {/* Summary details */}
              <div className="space-y-2.5 p-4 bg-black rounded-xl border border-neutral-900 text-xs">
                <h4 className="font-black uppercase tracking-wider text-[10px] text-neutral-400 mb-2">Booking Summary</h4>
                <div className="flex justify-between text-neutral-400">
                  <span>Category</span>
                  <span className="text-white font-bold uppercase tracking-wide">{category}</span>
                </div>
                <div className="flex justify-between text-neutral-400 font-mono">
                  <span>Date & Slot</span>
                  <span className="text-white font-medium">{date} @ {timeSlot.split(' ')[0]}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Service Address</span>
                  <span className="text-white font-medium text-right max-w-[200px] truncate">{selectedAddress}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Emergency express priority</span>
                  <span className="text-white font-medium">{emergencyOption === 'NONE' ? 'Standard' : `Yes (${emergencyOption})`}</span>
                </div>
                {emergencyOption !== 'NONE' && (
                  <div className="flex justify-between text-orange-400 border-t border-neutral-900 pt-2.5 mt-1">
                    <span>Priority charge (Automated)</span>
                    <span className="font-black font-mono text-sm">₹{emergencyOption === '30_MIN' ? 300 : emergencyOption === '1_HOUR' ? 150 : 75}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-between items-center p-6 border-t border-neutral-900 bg-black">
          <button
            type="button"
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2.5 text-[10px] font-black uppercase tracking-wider rounded-xl bg-neutral-900 border border-neutral-850 text-neutral-400 hover:text-white transition-colors"
          >
            {step === 1 ? "Cancel" : "Back"}
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={() => {
                if (step === 1 && !date) {
                  setError('Please choose a preferred date first.');
                  return;
                }
                setError('');
                setStep(step + 1);
              }}
              className="px-5 py-2.5 text-[10px] font-black uppercase tracking-wider rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white transition-all shadow-md shadow-indigo-600/10"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleCreateBooking}
              className="px-5 py-2.5 text-[10px] font-black uppercase tracking-wider rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white transition-all shadow-lg shadow-indigo-600/15 flex items-center gap-1.5"
            >
              {loading ? "Scheduling service..." : "Confirm & Book Service"}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
