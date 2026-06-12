'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Zap, Eraser, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

export default function AskPage() {
  const { username } = useParams();
  const [profile, setProfile] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (error) {
        setError('User not found');
      } else {
        setProfile(data);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [username, supabase]);

  const triggerConfetti = () => {
    const duration = 2000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 45, spread: 80, ticks: 100, zIndex: 100 };

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults, particleCount,
        origin: { x: 0.5, y: 0.9 }, // Shoot from bottom center
        colors: ['#6366F1', '#EC4899', '#F59E0B', '#10B981']
      });
    }, 250);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!message.trim()) return;
    setSending(true);

    const { error: insertError } = await supabase
      .from('questions')
      .insert({
        receiver_id: profile.id,
        message,
        status: 'pending'
      });

    if (insertError) {
      setError('Failed to send question');
      setSending(false);
    } else {
      setSent(true);
      setSending(false);
      setMessage('');
      triggerConfetti();
    }
  };

  const handleEmpty = () => {
    setMessage('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh] bg-[#F2F2F7]">
        <motion.div 
          animate={{ scale: [1, 1.15, 1], rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="h-20 w-20 bg-black rounded-[24px] flex items-center justify-center shadow-2xl"
        >
          <Zap className="text-white h-10 w-10 fill-current" />
        </motion.div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[100dvh] p-8 bg-[#F2F2F7] text-center">
        <h1 className="text-5xl font-black tracking-tighter mb-6 text-[#0F172A]">Signal Lost.</h1>
        <p className="text-slate-500 font-bold max-w-sm mb-12 leading-relaxed text-xl">
          The creator associated with this link is not found.
        </p>
        <Button asChild className="rounded-full px-12 h-16 text-xl bg-black text-white hover:bg-black/80">
          <Link href="/">Create Your Studio</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] bg-[#F8FAFC] flex flex-col items-center justify-center p-4 md:p-8 selection:bg-primary/20 selection:text-primary">
      
      {/* Background Soft Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] bg-blue-400/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] right-[20%] w-[600px] h-[600px] bg-orange-400/10 rounded-full blur-[140px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        className="w-full max-w-[560px] relative z-10"
      >
        <div className="bg-white rounded-[48px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] overflow-hidden border border-white">
          
          {/* Header Gradient Area */}
          <div className="h-48 w-full relative">
             <div className="absolute inset-0 bg-gradient-to-br from-[#A7C8F2] via-[#F6C6A0] to-[#E3A0B1] opacity-80" />
             <div className="absolute inset-0 bg-white/20 backdrop-blur-[2px]" />
          </div>

          <div className="px-8 pb-10 relative bg-white">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col items-center text-center pt-16 pb-6"
                >
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                    className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-8 border-4 border-white shadow-sm"
                  >
                    <Check className="h-10 w-10 text-green-500" strokeWidth={4} />
                  </motion.div>
                  <h2 className="text-4xl font-black tracking-tighter text-[#0F172A] mb-4">Congrats!</h2>
                  <p className="text-lg text-slate-500 font-bold mb-12">
                    Your message was secretly delivered.
                  </p>
                  <Button 
                    onClick={() => setSent(false)} 
                    className="w-full h-16 rounded-full text-xl font-bold bg-black text-white hover:bg-black/80 hover:scale-[1.02] active:scale-95 transition-all shadow-xl"
                  >
                    Send Another Message
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="compose"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="relative pt-20"
                >
                  {/* Centered Profile Header Block */}
                  <div className="absolute -top-16 left-1/2 -translate-x-1/2">
                    <Avatar className="h-32 w-32 border-[6px] border-white shadow-md bg-white">
                      <AvatarImage src={profile.avatar_url} className="object-cover" />
                      <AvatarFallback className="text-4xl font-black bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
                        {profile.display_name?.[0] || profile.username?.[0]}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  
                  <div className="text-center mb-10 mt-4">
                    <h1 className="text-3xl font-black tracking-tighter text-[#0F172A] leading-none mb-3">
                      {profile.display_name}
                    </h1>
                    <div className="flex items-center justify-center gap-2">
                      <span className="px-4 py-1.5 bg-[#EEF2FF] text-primary text-[13px] font-bold rounded-full">
                        @{profile.username}
                      </span>
                      <span className="px-4 py-1.5 bg-amber-50 text-amber-600 text-[13px] font-bold rounded-full">
                        Receiver
                      </span>
                    </div>
                  </div>

                  {/* Input Area */}
                  <div className="mb-8">
                    <textarea
                      placeholder="Type your anonymous message here..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={500}
                      className="w-full min-h-[160px] text-xl font-medium text-[#0F172A] placeholder:text-slate-300 resize-none outline-none leading-relaxed bg-transparent"
                    />
                    <div className="flex items-center justify-end gap-3 mt-2">
                      <div className="text-[13px] font-bold text-slate-400">
                        <span className={message.length >= 500 ? "text-red-500" : "text-[#0F172A]"}>{message.length}</span> <span className="text-slate-300">/ 500</span>
                      </div>
                      <div className="relative h-6 w-6 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 24 24">
                          <circle
                            cx="12"
                            cy="12"
                            r="10"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            className="text-slate-100"
                          />
                          <circle
                            cx="12"
                            cy="12"
                            r="10"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeDasharray={2 * Math.PI * 10}
                            strokeDashoffset={2 * Math.PI * 10 * (1 - message.length / 500)}
                            strokeLinecap="round"
                            className={cn(
                              "transition-all duration-300",
                              message.length >= 500 ? "text-red-500" : message.length > 400 ? "text-amber-500" : "text-primary"
                            )}
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-4">
                    <Button 
                      onClick={handleSend}
                      disabled={sending || !message.trim()}
                      className="flex-1 h-16 rounded-full text-xl font-black bg-black text-white hover:bg-black/80 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl disabled:opacity-50 disabled:hover:scale-100"
                    >
                      {sending ? <Loader2 className="h-6 w-6 animate-spin" /> : 'Confirm'}
                    </Button>
                    
                    <button
                      type="button"
                      onClick={handleEmpty}
                      disabled={!message}
                      className={cn(
                        "h-16 w-16 rounded-full flex items-center justify-center transition-all active:scale-95 shrink-0 shadow-sm",
                        message 
                          ? "bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 hover:shadow-md border border-red-100" 
                          : "bg-[#F8FAFC] text-slate-300 cursor-not-allowed border border-slate-100"
                      )}
                      aria-label="Empty message"
                    >
                      <Eraser className="h-6 w-6" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Global Footer */}
        <div className="mt-10 text-center">
          <Link href="/" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white rounded-full shadow-sm text-[13px] font-bold text-slate-500 hover:text-[#0F172A] transition-colors">
            <Zap className="h-4 w-4" /> Built with AQA
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
