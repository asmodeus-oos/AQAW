'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Clock, Trash2, Reply, MoreHorizontal, ExternalLink, Copy, CheckCircle, ShieldCheck } from 'lucide-react';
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
        supabase.from('questions').select('*, replies(*)').eq('receiver_id', user.id).order('created_at', { ascending: false })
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
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [supabase]);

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
      
      {/* Page Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-display mb-2">Inbox</h1>
          <p className="text-body">You have {unreadCount} unread message{unreadCount !== 1 ? 's' : ''}.</p>
        </div>
      </div>

      {/* Shareable Link Context Control */}
      <Card className="aqa-card bg-white p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex-1 w-full flex items-center gap-3 px-4 py-3 bg-background rounded-xl border border-border">
            <ExternalLink className="h-4 w-4 text-textSecondary shrink-0" />
            <span className="font-mono text-[14px] text-textPrimary truncate">{shareLink}</span>
          </div>
          <Button
            size="lg"
            variant="default"
            className="w-full sm:w-auto h-[44px] rounded-xl px-8"
            onClick={copyToClipboard}
          >
            {copied ? (
              <span className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Copied</span>
            ) : (
              <span className="flex items-center gap-2"><Copy className="h-4 w-4" /> Copy Link</span>
            )}
          </Button>
        </div>
      </Card>

      {/* Message Feed */}
      {questions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 bg-white rounded-full shadow-sm border border-border flex items-center justify-center mb-6">
            <MessageSquare className="h-8 w-8 text-textSecondary" />
          </div>
          <h3 className="text-h2 mb-2">No messages yet</h3>
          <p className="text-body max-w-sm">Share your link on social media to start receiving anonymous feedback.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {questions.map((q) => (
              <motion.div
                key={q.id}
                layout
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <Card className={cn(
                  "aqa-card aqa-card-hover group relative p-6",
                  !q.is_read ? "border-info/30 shadow-[0_0_0_1px_rgba(37,99,235,0.1)]" : ""
                )}>
                  {!q.is_read && (
                    <div className="absolute top-6 left-0 w-1 h-6 bg-info rounded-r-full" />
                  )}
                  
                  <div className="flex flex-col sm:flex-row gap-6">
                    {/* Message Content */}
                    <div className="flex-1 space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 bg-background text-textPrimary text-[12px] font-semibold rounded-md border border-border">
                          {q.category || 'General'}
                        </span>
                        <div className="flex items-center gap-1.5 text-caption">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                        </div>
                        {!q.is_read && (
                          <span className="text-[12px] font-semibold text-info flex items-center gap-1.5 ml-1">
                            <span className="h-1.5 w-1.5 bg-info rounded-full animate-pulse" /> New
                          </span>
                        )}
                      </div>
                      
                      <p className="text-[18px] sm:text-[20px] font-medium leading-relaxed text-textPrimary max-w-3xl">
                        {q.message}
                      </p>

                      {/* Reply Box (If exists) */}
                      {q.replies && q.replies.length > 0 && (
                        <div className="mt-4 p-4 bg-background rounded-xl border border-border">
                          <p className="text-label mb-1 flex items-center gap-2">
                            <Reply className="h-3.5 w-3.5" /> Your Reply
                          </p>
                          <p className="text-body text-textPrimary">{q.replies[0].reply}</p>
                        </div>
                      )}
                    </div>
                    
                    {/* Desktop Actions */}
                    <div className="hidden sm:flex flex-col justify-start items-end gap-2 border-l border-border pl-6">
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        <Reply className="h-4 w-4 mr-2" /> Reply
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-textSecondary hover:text-danger">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-textSecondary">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Mobile Actions */}
                    <div className="flex sm:hidden items-center justify-between pt-4 border-t border-border w-full">
                      <div className="flex items-center gap-1.5 text-success text-[12px] font-semibold bg-success/10 px-2 py-1 rounded-md">
                         <ShieldCheck className="h-3.5 w-3.5" /> Verified
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="h-8 rounded-lg">
                          <Reply className="h-3.5 w-3.5 mr-1.5" /> Reply
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-textSecondary">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
