'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Eraser, Check, Zap } from 'lucide-react';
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
        colors: ['#000000', '#F59E0B', '#10B981', '#3B82F6']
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
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-textSecondary" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-background text-center">
        <h1 className="text-display mb-4">Not Found</h1>
        <p className="text-body max-w-sm mb-8">
          The creator associated with this link does not exist.
        </p>
        <Button asChild size="lg">
          <Link href="/">Create Your AQA</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] flex flex-col items-center justify-center p-4 md:p-8 bg-background overflow-hidden">
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        className="w-full max-w-[480px] relative z-10"
      >
        <div className="bg-white rounded-[32px] shadow-[0_8px_40px_-12px_rgba(0,0,0,0.1)] overflow-hidden border border-border">
          
          {/* Header Gradient matching f840f88e02d42186e728debe95d49f0f.jpg */}
          <div className="h-40 w-full relative">
             <div className="absolute inset-0 bg-gradient-to-br from-[#A7C8F2] via-[#F6C6A0] to-[#E3A0B1]" />
          </div>

          <div className="px-6 sm:px-8 pb-8 relative bg-white">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center text-center pt-12 pb-4"
                >
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                    className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mb-6"
                  >
                    <Check className="h-8 w-8 text-success" strokeWidth={3} />
                  </motion.div>
                  <h2 className="text-h1 mb-2">Congrats!</h2>
                  <p className="text-body mb-8">
                    Your message was delivered securely and anonymously.
                  </p>
                  <Button 
                    onClick={() => setSent(false)} 
                    size="lg"
                    className="w-full h-14 rounded-[16px] text-[16px]"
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
                  transition={{ duration: 0.3 }}
                  className="relative pt-16"
                >
                  {/* Centered Avatar */}
                  <div className="absolute -top-16 left-1/2 -translate-x-1/2">
                    <Avatar className="h-28 w-28 border-4 border-white shadow-sm bg-white">
                      <AvatarImage src={profile.avatar_url} className="object-cover" />
                      <AvatarFallback className="text-3xl font-bold bg-background text-textSecondary">
                        {profile.display_name?.[0] || profile.username?.[0]}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  
                  <div className="text-center mb-8">
                    <h1 className="text-h1 mb-2">
                      {profile.display_name}
                    </h1>
                    <div className="flex items-center justify-center gap-2">
                      <span className="px-3 py-1 bg-background border border-border text-textPrimary text-[12px] font-semibold rounded-full">
                        @{profile.username}
                      </span>
                      <span className="px-3 py-1 bg-warning/10 text-warning text-[12px] font-semibold rounded-full">
                        Receiver
                      </span>
                    </div>
                  </div>

                  {/* Input Area */}
                  <div className="mb-6">
                    <textarea
                      placeholder="Type your anonymous message here..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={500}
                      className="w-full min-h-[140px] text-[16px] font-medium text-textPrimary placeholder:text-textSecondary resize-none outline-none leading-relaxed bg-transparent"
                    />
                    
                    {/* Character Counter & Progress Ring */}
                    <div className="flex items-center justify-end gap-3 border-t border-border/50 pt-2 mt-2">
                      <div className="text-[12px] font-semibold text-textSecondary">
                        <span className={message.length >= 500 ? "text-danger" : "text-textPrimary"}>{message.length}</span> / 500
                      </div>
                      <div className="relative h-5 w-5 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 24 24">
                          <circle
                            cx="12"
                            cy="12"
                            r="10"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            className="text-border"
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
                              message.length >= 500 ? "text-danger" : message.length > 400 ? "text-warning" : "text-primary"
                            )}
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3">
                    <Button 
                      onClick={handleSend}
                      disabled={sending || !message.trim()}
                      className="flex-1 h-14 rounded-[16px] text-[16px] font-bold"
                    >
                      {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Confirm'}
                    </Button>
                    
                    <button
                      type="button"
                      onClick={handleEmpty}
                      disabled={!message}
                      className={cn(
                        "h-14 w-14 rounded-[16px] flex items-center justify-center transition-all active:scale-95 shrink-0 shadow-sm border",
                        message 
                          ? "bg-danger/5 text-danger hover:bg-danger/10 border-danger/20" 
                          : "bg-background text-textSecondary cursor-not-allowed border-border opacity-50"
                      )}
                      aria-label="Empty message"
                    >
                      <Eraser className="h-5 w-5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Global Footer */}
        <div className="mt-8 text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-textSecondary hover:text-textPrimary transition-colors">
            <Zap className="h-3.5 w-3.5" /> Built with AQA
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
