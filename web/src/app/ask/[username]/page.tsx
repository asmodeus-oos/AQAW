'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Send, ShieldCheck, Heart, Sparkles, MessageCircle, Zap, ChevronLeft, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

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

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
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
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FAFAFC]">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20"
        >
          <Zap className="text-white h-8 w-8 fill-current" />
        </motion.div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#FAFAFC] text-center">
        <div className="w-24 h-24 bg-white rounded-[32px] shadow-ios flex items-center justify-center mb-8 border border-[#E5E5EA]">
          <MessageCircle className="h-10 w-10 text-[#AEAEB2]" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter mb-4 text-[#111111]">Ghost Town.</h1>
        <p className="text-[#8E8E93] font-bold max-w-[280px] mb-12 leading-relaxed text-lg">
          The creator you&apos;re looking for doesn&apos;t seem to be here.
        </p>
        <Button asChild className="rounded-full px-12 h-14 text-lg font-black shadow-2xl shadow-primary/20">
          <Link href="/">Join AQA Platform</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] bg-[#F2F2F7] overflow-hidden flex flex-col items-center selection:bg-primary selection:text-white">
      {/* Immersive Animated Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div 
          animate={{ 
            x: [0, 40, 0], 
            y: [0, -40, 0],
            scale: [1, 1.1, 1] 
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[10%] -right-[10%] w-[60%] h-[50%] bg-primary/5 rounded-full blur-[120px]"
        />
        <motion.div 
          animate={{ 
            x: [0, -40, 0], 
            y: [0, 40, 0],
            scale: [1, 1.2, 1] 
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-[10%] -left-[10%] w-[50%] h-[60%] bg-purple-500/5 rounded-full blur-[140px]"
        />
      </div>

      {/* Adaptive Header (Glassmorphism) */}
      <header className="w-full h-20 px-6 md:px-12 flex items-center justify-between sticky top-0 z-50 bg-white/40 backdrop-blur-xl border-b border-white/20">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-black/5 group-hover:scale-105 transition-transform">
            <Zap className="text-white h-5 w-5 fill-current" />
          </div>
          <span className="font-black text-xl tracking-tighter">AQA</span>
        </Link>
        <div className="flex items-center gap-4">
           <Link href="/register" className="text-[13px] font-black uppercase tracking-widest text-[#8E8E93] hover:text-primary transition-colors hidden sm:block">Sign Up</Link>
           <div className="h-4 w-[1px] bg-[#E5E5EA] hidden sm:block" />
           <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 rounded-full">
             <Sparkles className="h-3 w-3 text-primary" />
             <span className="text-[10px] font-black text-primary uppercase tracking-tighter">AI Guarded</span>
           </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1400px] mx-auto flex flex-col items-center justify-center p-4 md:p-8 relative z-10">
        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              className="w-full max-w-[540px]"
            >
              <Card className="ios-card text-center p-12 md:p-20 shadow-3xl">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 12 }}
                  className="w-28 h-28 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-10 shadow-inner"
                >
                  <Heart className="h-14 w-14 fill-current" />
                </motion.div>
                <h2 className="text-4xl font-black tracking-tighter mb-4">It&apos;s a wrap!</h2>
                <p className="text-[#8E8E93] font-bold text-lg leading-relaxed mb-12">
                  Your message has been delivered anonymously to {profile.display_name?.split(' ')[0]}.
                </p>
                <div className="flex flex-col gap-4">
                  <Button onClick={() => setSent(false)} className="rounded-[22px] h-16 text-xl font-black shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
                    Send Another One
                  </Button>
                  <Button asChild variant="outline" className="rounded-[22px] h-16 text-lg font-black border-[#E5E5EA]">
                    <Link href="/">
                      Create My Own Link <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              className="w-full max-w-[540px]"
            >
              <div className="flex flex-col items-center mb-10">
                <div className="relative group mb-6">
                  <Avatar className="h-32 w-32 md:h-40 md:w-40 border-[8px] border-white shadow-2xl transition-transform duration-500 group-hover:scale-105">
                    <AvatarImage src={profile.avatar_url} />
                    <AvatarFallback className="text-5xl font-black bg-primary text-white">
                      {profile.display_name?.[0] || profile.username?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <motion.div 
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                    className="absolute -bottom-2 -right-2 h-12 w-12 bg-white rounded-2xl shadow-xl flex items-center justify-center border border-[#F2F2F7]"
                  >
                    <MessageCircle className="h-6 w-6 text-primary fill-primary/10" />
                  </motion.div>
                </div>
                <div className="text-center">
                  <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-[#111111]">{profile.display_name}</h1>
                  <p className="text-lg font-bold text-primary mt-1">@{profile.username}</p>
                </div>
              </div>

              <Card className="ios-card border-none shadow-3xl overflow-visible">
                <form onSubmit={handleSend} className="p-8 md:p-12 space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                      <label className="text-[13px] font-black text-[#8E8E93] uppercase tracking-[0.1em]">Ask Anonymously</label>
                      <div className="px-2 py-0.5 bg-[#F2F2F7] rounded-full text-[10px] font-black text-[#AEAEB2]">
                        {message.length} / 500
                      </div>
                    </div>
                    <div className="relative group">
                      <Textarea
                        placeholder={`Say something nice to ${profile.display_name?.split(' ')[0]}...`}
                        className={cn(
                          "min-h-[200px] md:min-h-[240px] text-xl font-bold p-8 rounded-[32px] bg-[#FAFAFC] border-none shadow-inner focus:ring-[12px] focus:ring-primary/5 transition-all leading-tight",
                          "placeholder:text-[#D1D1D6] scrollbar-hide"
                        )}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength={500}
                        required
                      />
                    </div>
                  </div>
                  <Button 
                    className="w-full h-18 rounded-[28px] text-2xl font-black shadow-3xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 group overflow-hidden" 
                    type="submit" 
                    disabled={sending || !message.trim()}
                    style={{ height: '72px' }}
                  >
                    {sending ? (
                      <span className="flex items-center gap-4">
                         <div className="h-8 w-8 border-[5px] border-white/30 border-t-white rounded-full animate-spin" />
                        Delivering...
                      </span>
                    ) : (
                      <span className="flex items-center gap-3">
                        Send Message <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                      </span>
                    )}
                  </Button>
                </form>
                
                <div className="px-10 pb-8 text-center">
                  <p className="flex items-center justify-center gap-2 text-[11px] font-black text-[#AEAEB2] uppercase tracking-tighter">
                    <ShieldCheck className="h-4 w-4 text-green-500" />
                    Verified Ghost Protocol Enabled
                  </p>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Global Footer */}
      <footer className="w-full max-w-[1400px] px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10 border-t border-[#E5E5EA]/50 md:border-none">
        <p className="text-[13px] font-bold text-[#AEAEB2]">Powered by AQA Neural Engine</p>
        <nav className="flex items-center gap-8 text-[12px] font-black uppercase tracking-widest text-[#8E8E93]">
           <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
           <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
           <Link href="/" className="text-primary hover:underline">Get your own link</Link>
        </nav>
      </footer>
    </div>
  );
}
