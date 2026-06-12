'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Clock, Trash2, ExternalLink, Copy, CheckCircle, Instagram, Twitter, Facebook, Bell, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export default function InboxPage() {
  const [profile, setProfile] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const fetchInitialData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, questionsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('questions').select('*').eq('receiver_id', user.id).order('created_at', { ascending: false })
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (questionsRes.data) setQuestions(questionsRes.data);
      
      setLoading(false);
    };

    fetchInitialData();

    const subscription = supabase
      .channel('inbox_changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'questions' }, (payload) => {
        setQuestions((prev) => [payload.new, ...prev]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'questions' }, (payload) => {
        setQuestions((prev) => prev.map(q => q.id === payload.new.id ? payload.new : q));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [supabase]);

  const markAllAsRead = async () => {
    if (!profile) return;
    const unreadIds = questions.filter(q => !q.is_read).map(q => q.id);
    if (unreadIds.length === 0) return;

    // Optimistic UI update
    setQuestions(prev => prev.map(q => ({ ...q, is_read: true })));

    await supabase
      .from('questions')
      .update({ is_read: true })
      .in('id', unreadIds);
  };

  const markAsRead = async (id: string) => {
    const q = questions.find(q => q.id === id);
    if (!q || q.is_read) return;

    setQuestions(prev => prev.map(item => item.id === id ? { ...item, is_read: true } : item));
    await supabase.from('questions').update({ is_read: true }).eq('id', id);
  };

  const deleteMessage = async (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
    await supabase.from('questions').delete().eq('id', id);
  };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'aqaw.vercel.app';
  const shareLink = `${appUrl.replace(/^https?:\/\//, '')}/ask/${profile?.username}`;

  const copyToClipboard = () => {
    const fullUrl = appUrl.startsWith('http') ? `${appUrl}/ask/${profile?.username}` : `https://${appUrl}/ask/${profile?.username}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 aqa-card animate-pulse bg-white/50" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 aqa-card animate-pulse bg-white/50" />
        ))}
      </div>
    );
  }

  const unreadCount = questions.filter(q => !q.is_read).length;

  return (
    <div className="space-y-8 pb-12">
      
      {/* Unread Alert Banner */}
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="bg-blue-50/80 backdrop-blur-md border border-blue-200 p-4 md:p-5 rounded-[20px] flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                <Bell className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-[15px] font-bold text-blue-900 leading-tight">You have {unreadCount} unread message{unreadCount !== 1 ? 's' : ''}</p>
                <p className="text-[13px] font-medium text-blue-700">Check them out below.</p>
              </div>
            </div>
            <Button 
              onClick={markAllAsRead} 
              variant="outline" 
              className="w-full sm:w-auto h-10 px-6 rounded-full border-blue-300 text-blue-700 hover:bg-blue-100 hover:border-blue-400 font-semibold bg-white"
            >
              <CheckCircle className="h-4 w-4 mr-2" /> Mark all as read
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Section Redesign */}
      <Card className="aqa-card bg-white p-6 md:p-8 overflow-visible">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-8 w-8 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
            <ExternalLink className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-h3">Your unique link</h2>
            <p className="text-caption">Share this everywhere to receive anonymous messages.</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
          <div className="flex-1 w-full flex items-center gap-3 px-5 py-4 bg-background rounded-2xl border border-border">
            <span className="font-mono text-[15px] font-medium text-textPrimary truncate">{shareLink}</span>
          </div>
          <Button
            size="lg"
            className="w-full md:w-auto h-[54px] rounded-2xl px-10 font-bold shadow-md shadow-primary/20"
            onClick={copyToClipboard}
          >
            {copied ? (
              <span className="flex items-center gap-2"><CheckCircle className="h-5 w-5" /> Copied</span>
            ) : (
              <span className="flex items-center gap-2"><Copy className="h-5 w-5" /> Copy Link</span>
            )}
          </Button>
        </div>

        <div className="flex flex-wrap gap-3">
          <a 
            href={`https://twitter.com/intent/tweet?text=Send%20me%20anonymous%20messages!&url=https://${shareLink}`} 
            target="_blank" rel="noopener noreferrer"
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-black text-white font-semibold hover:bg-black/80 transition-colors shadow-sm"
          >
            <Twitter className="h-4 w-4 fill-current" /> X (Twitter)
          </a>
          <a 
            href={`https://www.facebook.com/sharer/sharer.php?u=https://${shareLink}`} 
            target="_blank" rel="noopener noreferrer"
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#1877F2] text-white font-semibold hover:bg-[#1877F2]/90 transition-colors shadow-sm"
          >
            <Facebook className="h-4 w-4 fill-current" /> Facebook
          </a>
          <button 
            onClick={copyToClipboard}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white font-semibold hover:opacity-90 transition-opacity shadow-sm"
          >
            <Instagram className="h-4 w-4" /> Instagram
          </button>
        </div>
      </Card>

      {/* Message Feed */}
      {questions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-20 w-20 bg-white rounded-full shadow-sm border border-border flex items-center justify-center mb-6">
            <MessageSquare className="h-8 w-8 text-textSecondary" />
          </div>
          <h3 className="text-h2 mb-2">No messages yet</h3>
          <p className="text-body max-w-sm">Share your link on social media to start receiving anonymous feedback.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {questions.map((q) => (
              <motion.div
                key={q.id}
                layout
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                onViewportEnter={() => markAsRead(q.id)} // Mark as read when it comes into view
              >
                <Card 
                  onClick={() => markAsRead(q.id)}
                  className={cn(
                    "aqa-card overflow-hidden transition-all duration-300",
                    !q.is_read ? "border-primary/20 shadow-[0_8px_30px_-4px_rgba(79,70,229,0.15)] bg-gradient-to-b from-white to-primary/[0.02]" : "bg-white"
                  )}
                >
                  <CardContent className="p-0">
                    <div className="p-6 md:p-8 space-y-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase",
                            q.category === 'Funny' ? "bg-amber-100 text-amber-700" :
                            q.category === 'Love' ? "bg-rose-100 text-rose-700" :
                            q.category === 'Work' ? "bg-emerald-100 text-emerald-700" :
                            "bg-blue-100 text-blue-700"
                          )}>
                            {q.category || 'General'}
                          </div>
                          <div className="flex items-center gap-1.5 text-caption">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {!q.is_read && (
                            <span className="flex items-center gap-1.5 px-2.5 py-1 bg-primary text-white text-[11px] font-bold rounded-full">
                              New
                            </span>
                          )}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-textSecondary hover:bg-danger/10 hover:text-danger rounded-full"
                            onClick={(e) => { e.stopPropagation(); deleteMessage(q.id); }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="relative">
                        <MessageSquare className="absolute -left-2 -top-2 h-10 w-10 text-primary/[0.03] rotate-180 pointer-events-none" />
                        <p className="text-[18px] md:text-[22px] font-medium leading-relaxed text-[#111827] whitespace-pre-wrap relative z-10 pl-2 border-l-[3px] border-primary/20">
                          {q.message}
                        </p>
                      </div>
                      
                      <div className="flex justify-end pt-2">
                        {q.is_read ? (
                          <div className="flex items-center gap-1.5 text-success text-[12px] font-semibold">
                            <Eye className="h-3.5 w-3.5" /> Viewed
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-textSecondary text-[12px] font-medium">
                            <Eye className="h-3.5 w-3.5" /> Tap to mark viewed
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
