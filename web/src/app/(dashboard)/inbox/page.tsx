'use client';

import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageSquare, Clock, Trash2, Reply, MoreHorizontal, ExternalLink, Copy, CheckCircle, ShieldCheck, Heart, Share, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import Masonry from 'react-masonry-css';

// Import html2canvas to generate shareable images
import html2canvas from 'html2canvas';

export default function InboxPage() {
  const [profile, setProfile] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  
  // Share Card States
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [activeShareQuestion, setActiveShareQuestion] = useState<any>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const shareCardRef = useRef<HTMLDivElement>(null);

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

    setQuestions(prev => prev.map(q => ({ ...q, is_read: true })));
    await supabase.from('questions').update({ is_read: true }).in('id', unreadIds);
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

  const handleShareClick = (question: any) => {
    setActiveShareQuestion(question);
    setIsShareModalOpen(true);
  };

  const downloadShareImage = async () => {
    if (!shareCardRef.current) return;
    setIsGeneratingImage(true);
    try {
      const canvas = await html2canvas(shareCardRef.current, { scale: 2, backgroundColor: null });
      const image = canvas.toDataURL("image/png");
      const link = document.createElement('a');
      link.href = image;
      link.download = `aqa-message-${activeShareQuestion.id}.png`;
      link.click();
    } catch (err) {
      console.error("Failed to generate image", err);
    } finally {
      setIsGeneratingImage(false);
    }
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
      <div className="w-full">
         <div className="h-40 w-full bg-white/50 rounded-[32px] animate-pulse border border-border mb-8" />
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
           {[1, 2, 3, 4, 5, 6].map((i) => (
             <div key={i} className="h-64 bg-white/50 rounded-[24px] animate-pulse border border-border" />
           ))}
         </div>
      </div>
    );
  }

  const unreadCount = questions.filter(q => !q.is_read).length;

  const masonryBreakpoints = {
    default: 4,
    1440: 3,
    1024: 2,
    768: 1
  };

  return (
    <div className="w-full pb-20">
      
      {/* 1. Universal Top Controls & Link Card */}
      <div className="flex flex-col gap-6 mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-display tracking-tighter text-[#111827]">Messages</h1>
            <p className="text-[16px] text-[#6B7280] font-medium mt-1">
              You have {unreadCount} unread note{unreadCount !== 1 ? 's' : ''}.
            </p>
          </div>
          {unreadCount > 0 && (
            <Button onClick={markAllAsRead} variant="secondary" className="h-10 px-5 rounded-full font-semibold shadow-sm">
              <CheckCircle className="h-4 w-4 mr-2 text-success" /> Mark all read
            </Button>
          )}
        </div>

        <Card className="aqa-card p-4 md:p-6 bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex-1 w-full flex items-center gap-3 px-5 py-3.5 bg-[#F6F7F9] rounded-2xl border border-border">
            <ExternalLink className="h-5 w-5 text-primary shrink-0" />
            <span className="font-mono text-[15px] font-medium text-[#111827] truncate">{shareLink}</span>
          </div>
          <Button
            size="lg"
            className="w-full sm:w-auto h-[52px] rounded-2xl px-10 font-bold bg-[#111827] text-white hover:bg-black transition-all shadow-md active:scale-95"
            onClick={copyToClipboard}
          >
            {copied ? (
              <span className="flex items-center gap-2"><CheckCircle className="h-5 w-5" /> Copied</span>
            ) : (
              <span className="flex items-center gap-2"><Copy className="h-5 w-5" /> Copy Link</span>
            )}
          </Button>
        </Card>
      </div>

      {/* 2. Masonry Feed */}
      {questions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-[32px] border border-border shadow-sm">
          <div className="w-24 h-24 bg-[#F6F7F9] rounded-[24px] flex items-center justify-center mb-6">
            <MessageSquare className="h-10 w-10 text-[#6B7280]" />
          </div>
          <h3 className="text-3xl font-bold tracking-tight mb-3">No messages yet</h3>
          <p className="text-[16px] text-[#6B7280] max-w-sm leading-relaxed">
            Share your link on Instagram, X, or Threads to start receiving anonymous notes.
          </p>
          <Button className="mt-8 rounded-full h-12 px-8" onClick={copyToClipboard}>
            Copy Link
          </Button>
        </div>
      ) : (
        <Masonry
          breakpointCols={masonryBreakpoints}
          className="flex w-auto -ml-6"
          columnClassName="pl-6 bg-clip-padding"
        >
          <AnimatePresence mode="popLayout">
            {questions.map((q) => (
              <motion.div
                key={q.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="mb-6"
                onViewportEnter={() => markAsRead(q.id)}
              >
                <Card 
                  onClick={() => markAsRead(q.id)}
                  className={cn(
                    "aqa-card aqa-card-hover group relative overflow-hidden flex flex-col p-6 sm:p-7 border transition-all duration-300",
                    !q.is_read ? "border-primary/20 shadow-[0_4px_24px_-4px_rgba(79,70,229,0.1)] bg-[#FAFAFF]" : "border-border bg-white"
                  )}
                >
                  {/* Top Area: Badge & Time */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2">
                       <div className="h-8 w-8 bg-[#F6F7F9] rounded-full flex items-center justify-center shrink-0">
                         <ShieldCheck className="h-4 w-4 text-primary" />
                       </div>
                       <span className="text-[14px] font-bold text-[#111827]">Anonymous</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {!q.is_read && (
                         <span className="h-2 w-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(79,70,229,0.6)]" />
                      )}
                      <span className="text-[13px] font-medium text-[#6B7280]">
                        {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  
                  {/* Message Content (No Truncation) */}
                  <div className="flex-1 mb-8">
                    <p className="text-[16px] leading-[1.6] text-[#111827] font-medium whitespace-pre-wrap break-words">
                      {q.message}
                    </p>
                  </div>
                  
                  {/* Action Area */}
                  <div className="pt-4 border-t border-[#F6F7F9] flex items-center justify-between mt-auto">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-danger/10 hover:text-danger text-[#6B7280] transition-colors" onClick={(e) => { e.stopPropagation(); deleteMessage(q.id); }}>
                        <Trash2 className="h-5 w-5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-[#F6F7F9] text-[#6B7280] transition-colors">
                        <Heart className="h-5 w-5" />
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="h-10 rounded-full px-5 font-semibold text-[14px] border-border text-[#111827] hover:bg-[#F6F7F9]">
                        <Reply className="h-4 w-4 mr-2 text-[#6B7280]" />
                        Reply
                      </Button>
                      <Button onClick={(e) => { e.stopPropagation(); handleShareClick(q); }} variant="default" className="h-10 rounded-full px-5 font-semibold text-[14px] bg-primary text-white hover:bg-primary/90 shadow-sm">
                        <Share className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </Masonry>
      )}

      {/* 3. Viral Share Modal */}
      <AnimatePresence>
        {isShareModalOpen && activeShareQuestion && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#111827]/40 backdrop-blur-sm z-[100]"
              onClick={() => setIsShareModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[500px] z-[110] p-4 md:p-0"
            >
              <div className="bg-[#F6F7F9] rounded-[32px] shadow-2xl border border-white/50 overflow-hidden flex flex-col">
                
                {/* The exportable Canvas Area */}
                <div className="p-8 pb-4 flex justify-center bg-[#F6F7F9]">
                  <div 
                    ref={shareCardRef}
                    className="w-full bg-white rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.08)] overflow-hidden relative"
                  >
                     {/* Open Graph Style Background Pattern */}
                     <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-primary via-purple-500 to-pink-500 opacity-10" />
                     
                     <div className="p-8 relative z-10">
                        <div className="flex items-center gap-3 mb-8">
                           <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/20">
                             <Sparkles className="h-5 w-5 text-white" />
                           </div>
                           <div>
                             <p className="text-[12px] font-bold text-primary uppercase tracking-widest leading-none mb-1">Anonymous Note</p>
                             <p className="text-[14px] font-semibold text-[#6B7280]">Sent via AQA</p>
                           </div>
                        </div>

                        <p className="text-[24px] font-bold leading-[1.4] text-[#111827] mb-10 whitespace-pre-wrap">
                          "{activeShareQuestion.message}"
                        </p>

                        <div className="pt-6 border-t border-[#E5E7EB] flex items-center gap-4">
                           <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                             <AvatarImage src={profile?.avatar_url} className="object-cover" />
                             <AvatarFallback className="bg-primary text-white font-bold">{profile?.username?.[0]}</AvatarFallback>
                           </Avatar>
                           <div>
                             <p className="text-[15px] font-bold text-[#111827] leading-none mb-1">Send me a message</p>
                             <p className="text-[14px] font-medium text-primary">aqa.app/ask/{profile?.username}</p>
                           </div>
                        </div>
                     </div>
                  </div>
                </div>

                <div className="p-8 pt-4 flex flex-col gap-3">
                  <Button 
                    onClick={downloadShareImage}
                    disabled={isGeneratingImage}
                    className="w-full h-14 rounded-2xl text-[16px] font-bold bg-[#111827] text-white hover:bg-black transition-all"
                  >
                    {isGeneratingImage ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Share className="h-5 w-5 mr-2" />}
                    {isGeneratingImage ? 'Generating Image...' : 'Save Image for Socials'}
                  </Button>
                  <Button variant="ghost" onClick={() => setIsShareModalOpen(false)} className="w-full h-12 rounded-2xl text-[15px] font-semibold text-[#6B7280]">
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
