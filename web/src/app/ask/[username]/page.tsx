'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Eraser, Check, Zap, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

export default function AskPage() {
  const { username } = useParams();
  const [profile, setProfile] = useState<any>(null);
  const [publicReplies, setPublicReplies] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isToxic, setIsToxic] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      // 1. Fetch Profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (profileError || !profileData) {
        setError('User not found');
        setLoading(false);
        return;
      }

      setProfile(profileData);

      // 2. Fetch Public Replies for this user
      const { data: repliesData } = await supabase
        .from('user_questions_view')
        .select('*')
        .eq('receiver_username', username)
        .not('reply_id', 'is', null)
        .order('reply_created_at', { ascending: false });

      if (repliesData) {
        setPublicReplies(repliesData);
      }

      setLoading(false);
    };

    fetchData();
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
        origin: { x: 0.5, y: 0.9 },
        colors: ['#000000', '#F59E0B', '#10B981', '#3B82F6']
      });
    }, 250);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!message.trim()) return;
    setSending(true);

    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        receiver_id: profile.id,
        message
      })
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'Failed to send question');
      if (data.isToxic) {
        setIsToxic(true);
        setTimeout(() => setIsToxic(false), 600);
      }
      setSending(false);
    } else {
      setSent(true);
      setSending(false);
      setMessage('');
      setIsToxic(false);
      triggerConfetti();
    }
  };

  const handleEmpty = () => {
    setMessage('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh] bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-textSecondary" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[100dvh] p-6 bg-background text-center">
        <h1 className="text-display mb-4">Not Found</h1>
        <p className="text-body max-w-sm mb-8">
          The creator associated with this link does not exist.
        </p>
        <Button asChild size="lg" className="rounded-full">
          <Link href="/">Create Your AQA</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background">
      {/* Background Gradient Effect */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[50%] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-secondary/10 blur-[120px]" />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 py-12 md:py-20 flex flex-col items-center">
        
        {/* Profile Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <Avatar className="h-28 w-28 md:h-32 md:w-32 border-4 border-surface shadow-ios mx-auto mb-4">
            <AvatarImage src={profile.avatar_url} className="object-cover" />
            <AvatarFallback className="text-4xl font-bold bg-surface-secondary text-textPrimary">
              {profile.display_name?.[0] || profile.username?.[0]}
            </AvatarFallback>
          </Avatar>
          <h1 className="text-h1 mb-1">{profile.display_name || profile.username}</h1>
          <p className="text-body font-medium text-textSecondary mb-4">@{profile.username}</p>
          {profile.bio && (
            <p className="text-body max-w-md mx-auto">{profile.bio}</p>
          )}
        </motion.div>

        {/* Compose Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full max-w-xl"
        >
          <div className="aqa-card p-6 md:p-8 mb-12">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center text-center py-8"
                >
                  <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mb-6">
                    <Check className="h-10 w-10 text-success" strokeWidth={3} />
                  </div>
                  <h2 className="text-h2 mb-2">Sent Successfully!</h2>
                  <p className="text-body mb-8">
                    Your message was delivered securely and anonymously.
                  </p>
                  <Button 
                    onClick={() => setSent(false)} 
                    size="lg"
                    className="w-full rounded-2xl h-14 text-[17px] font-semibold"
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
                >
                  <h2 className="text-h3 mb-4 text-center">Ask me anything anonymously</h2>
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      className="mb-4 text-center text-[14px] font-medium text-danger"
                    >
                      {error}
                    </motion.div>
                  )}
                  <div className="mb-6 relative">
                    <motion.textarea
                      placeholder="Type your message here..."
                      value={message}
                      animate={isToxic ? { x: [-10, 10, -10, 10, -5, 5, 0] } : {}}
                      transition={{ duration: 0.4 }}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (error) setError(null);
                      }}
                      maxLength={500}
                      className={cn(
                        "aqa-input min-h-[160px] py-4 resize-none !rounded-2xl transition-colors duration-300",
                        isToxic ? "border-danger/50 bg-danger/5 text-danger focus:border-danger focus:ring-danger/20" : ""
                      )}
                    />
                    <div className="absolute bottom-4 right-4 text-caption font-medium">
                      <span className={message.length >= 500 ? "text-danger" : "text-textSecondary"}>{message.length}</span> / 500
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button 
                      onClick={handleSend}
                      disabled={sending || !message.trim()}
                      className="flex-1 h-14 rounded-2xl text-[17px] font-semibold shadow-ios"
                    >
                      {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Send Message'}
                    </Button>
                    
                    <button
                      type="button"
                      onClick={handleEmpty}
                      disabled={!message}
                      className={cn(
                        "h-14 w-14 rounded-2xl flex items-center justify-center transition-all active:scale-95 shrink-0 shadow-sm border",
                        message 
                          ? "bg-danger/10 text-danger border-danger/20 hover:bg-danger/20" 
                          : "bg-surface-secondary text-textSecondary cursor-not-allowed border-transparent"
                      )}
                    >
                      <Eraser className="h-6 w-6" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Public Replies Feed */}
        {publicReplies.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full max-w-xl"
          >
            <div className="flex items-center gap-2 mb-6 px-2">
              <MessageSquare className="h-5 w-5 text-textSecondary" />
              <h3 className="text-h3">Public Replies</h3>
            </div>
            
            <div className="space-y-6">
              {publicReplies.map((reply) => (
                <div key={reply.id} className="aqa-card p-6 overflow-hidden relative">
                  {reply.is_pinned && (
                    <div className="absolute top-0 right-0 bg-warning text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                      PINNED
                    </div>
                  )}
                  {/* The Question */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-6 w-6 rounded-full bg-surface-tertiary flex items-center justify-center">
                        <span className="text-[10px]">❓</span>
                      </div>
                      <span className="text-label text-textSecondary">Anonymous asked</span>
                    </div>
                    <p className="text-body font-medium text-textPrimary pl-8">
                      {reply.message}
                    </p>
                  </div>
                  
                  {/* The Reply */}
                  <div className="pl-8 border-l-2 border-border/50 ml-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={profile.avatar_url} />
                        <AvatarFallback>{profile.username?.[0]}</AvatarFallback>
                      </Avatar>
                      <span className="text-label">{profile.display_name || profile.username}</span>
                    </div>
                    <p className="text-body text-textSecondary whitespace-pre-wrap">
                      {reply.reply}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <div className="mt-16 text-center">
          <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-[13px] font-semibold text-textSecondary hover:text-textPrimary transition-colors shadow-sm">
            <Zap className="h-4 w-4" /> Powered by AQA
          </Link>
        </div>
      </div>
    </div>
  );
}
