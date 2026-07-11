import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, MessageSquare, Send, X, Bot, Shield, Circle, HelpCircle } from 'lucide-react';

interface AICustomerAssistantProps {
  user: any;
}

export default function AICustomerAssistant({ user }: AICustomerAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<any[]>([
    {
      role: 'assistant',
      content: `Hello! I am your FixMate AI assistant. I can help explain our premium local services in Virar, guide you through our zero-upfront pricing policy, or help you diagnose plumbing/electrical issues. What can I do for you today?`
    }
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          userProfile: user
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI Failed');

      setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `My apologies! I experienced a momentary network blip, but I'm here. At FixMate, we offer premier local mechanics across Virar and Mumbai with absolute zero-upfront fees. Let me know if you would like me to help schedule a Plumber or AC Specialist for you right now!`
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating launcher button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 p-4 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xl hover:from-indigo-500 hover:to-violet-500 transition-all scale-100 active:scale-95 duration-200 group border border-indigo-400/20 flex items-center gap-2"
        id="ai-floating-trigger"
      >
        <Sparkles className="w-5 h-5 animate-pulse" />
        <span className="text-[10px] font-black uppercase tracking-wider pr-1 hidden sm:inline-block">AI Assistant</span>
      </button>

      {/* Floating chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-40 w-full max-w-sm h-[500px] overflow-hidden bg-[#09090b] border border-neutral-900 rounded-2xl shadow-2xl flex flex-col"
            id="ai-chat-window"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-neutral-900 bg-black">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 flex items-center justify-center">
                  <Bot className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <h3 className="text-[11px] font-black uppercase tracking-wider text-white">FixMate AI Companion</h3>
                  <span className="text-[8px] font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                    <Circle className="w-1.5 h-1.5 fill-emerald-400" /> Active (Gemini API)
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-neutral-500 hover:text-white rounded-lg hover:bg-neutral-900 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/40">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-tr-none'
                        : 'bg-neutral-900 text-neutral-200 rounded-tl-none border border-neutral-800'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-neutral-900 text-neutral-400 rounded-2xl rounded-tl-none px-4 py-3 text-xs border border-neutral-800 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-neutral-600 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-neutral-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-neutral-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Suggested prompts helper */}
            <div className="px-4 py-2 border-t border-neutral-900 bg-black/80 flex gap-1.5 overflow-x-auto whitespace-nowrap text-[9px] font-black uppercase tracking-wider scrollbar-none">
              <button
                onClick={() => setInput("How does payments QR code work?")}
                className="px-2 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-400 border border-neutral-800"
              >
                ❓ QR Payments
              </button>
              <button
                onClick={() => setInput("What services do you offer in Virar?")}
                className="px-2 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-400 border border-neutral-800"
              >
                📍 Virar Services
              </button>
              <button
                onClick={() => setInput("Do I have to pay upfront?")}
                className="px-2 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-400 border border-neutral-800"
              >
                💸 Upfront Fees?
              </button>
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 bg-black border-t border-neutral-900 flex gap-2">
              <input
                type="text"
                placeholder="Ask about pricing, services, locations..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-neutral-900 border border-neutral-800 text-xs rounded-xl px-3.5 py-2 text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500/50"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:from-indigo-500 hover:to-indigo-400 transition-colors disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
