'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Clock, ChevronRight, Reply, Trash2, ShieldCheck, Search, Filter, Sparkles, Star, ExternalLink, Copy, CheckCircle, Instagram, Twitter, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export default function InboxPage() {
  const [profile, setProfile] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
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

  const filteredQuestions = questions.filter(q => 
    q.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="h-64 bg-white/50 rounded-[40px] animate-pulse border border-white" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 bg-white/50 rounded-[40px] animate-pulse border border-white" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      
      {/* 1. Dashboard Element: Kinetic Launch Panel */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Card className="premium-card bg-[#0F172A] text-white border-none shadow-3xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none overflow-hidden">
             <div className="absolute -top-1/2 -right-1/4 w-full h-full bg-primary rounded-full blur-[120px] animate-pulse" />
             <div className="absolute -bottom-1/2 -left-1/4 w-full h-full bg-purple-500 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
          </div>
          
          <div className="grid lg:grid-cols-5 items-stretch relative z-10">
             <div className="lg:col-span-3 p-10 md:p-14 border-b lg:border-b-0 lg:border-r border-white/5">
                <div className="flex items-center gap-3 mb-6">
                   <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]" />
                   <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Live Connection</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-[0.9] mb-6">Your studio is live.</h2>
                <p className="text-slate-400 text-lg font-bold max-w-lg mb-10">
                   Share your unique link to start receiving anonymous questions.
                </p>
                <div className="flex flex-col md:flex-row items-stretch gap-4">
                  <div className="flex-1 flex items-center gap-4 px-6 py-5 bg-white/5 rounded-[22px] border border-white/10 group-hover:bg-white/10 transition-all">
                    <ExternalLink className="h-5 w-5 text-slate-500" />
                    <span className="flex-1 font-mono text-[16px] text-slate-300 truncate select-all tracking-tight">{shareLink}</span>
                  </div>
                  <Button
                    size="lg"
                    className="h-[64px] px-10 rounded-[22px] bg-white text-primary text-lg font-black hover:scale-105 active:scale-95 transition-all shadow-xl"
                    onClick={copyToClipboard}
                  >
                    {copied ? (
                      <span className="flex items-center gap-2">Success!</span>
                    ) : (
                      <span className="flex items-center gap-2"><Copy className="h-5 w-5" /> Copy ID</span>
                    )}
                  </Button>
                </div>
             </div>
             
             <div className="lg:col-span-2 p-10 md:p-14 flex flex-col justify-between bg-white/5">
                <div className="space-y-6">
                   <h3 className="text-[12px] font-black uppercase tracking-[0.3em] text-slate-500">Quick Actions</h3>
                   <div className="flex flex-wrap gap-3">
                      <Button variant="outline" className="rounded-full h-11 px-6 border-white/10 text-white hover:bg-white/10 font-black text-[13px]">
                        <Instagram className="h-4 w-4 mr-2" /> Stories
                      </Button>
                      <Button variant="outline" className="rounded-full h-11 px-6 border-white/10 text-white hover:bg-white/10 font-black text-[13px]">
                        <Twitter className="h-4 w-4 mr-2" /> Update
                      </Button>
                   </div>
                </div>
                <div className="pt-10">
                   <Button variant="ghost" className="text-primary hover:text-white hover:bg-primary rounded-full px-0 hover:px-6 h-12 transition-all font-black" asChild>
                      <a href={`/ask/${profile?.username}`} target="_blank">
                        Preview Interface <ArrowUpRight className="h-4 w-4 ml-2" />
                      </a>
                   </Button>
                </div>
             </div>
          </div>
        </Card>
      </motion.div>

      {/* 2. Dynamic Inbox Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mt-16 mb-8 pt-8 border-t border-slate-200/50">
        <div>
          <div className="flex items-center gap-3 mb-4">
             <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Star className="h-4 w-4 text-primary fill-primary" />
             </div>
             <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Neural Stream</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-[#0F172A]">Inbox.</h2>
          <p className="text-slate-400 font-bold mt-4 text-xl">You have {questions.filter(q => !q.is_read).length} unread signals.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-all" />
            <input 
              type="text" 
              placeholder="Search stream..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-14 bg-white border-none rounded-full pl-14 pr-8 text-[15px] font-bold shadow-premium focus:ring-[8px] focus:ring-primary/5 outline-none w-full md:w-80 transition-all placeholder:text-slate-200"
            />
          </div>
          <Button variant="outline" size="icon" className="h-14 w-14 rounded-full bg-white border-none shadow-premium">
            <Filter className="h-6 w-6 text-slate-400" />
          </Button>
        </div>
      </div>

      {/* 3. Messages Feed */}
      {filteredQuestions.length === 0 ? (
        <Card className="premium-card bg-transparent border-4 border-dashed border-white shadow-none py-32">
          <CardContent className="flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-white rounded-[40px] shadow-premium flex items-center justify-center mb-10 border border-white">
              <MessageSquare className="h-10 w-10 text-slate-100" />
            </div>
            <h3 className="text-3xl font-black tracking-tighter text-[#0F172A]">Stream Offline.</h3>
            <p className="text-slate-400 font-bold max-w-sm mt-4 text-lg">
              {searchQuery ? "No matching signals found." : "When users interact with your link, their messages will materialize here."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-8">
          <AnimatePresence mode="popLayout">
            {filteredQuestions.map((q) => (
              <motion.div
                key={q.id}
                layout
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <Card className={cn(
                  "premium-card group relative overflow-hidden transition-all duration-500",
                  !q.is_read ? "ring-2 ring-primary shadow-3xl bg-white scale-[1.02]" : "bg-white/60 hover:bg-white"
                )}>
                  {!q.is_read && (
                    <div className="absolute top-0 left-0 bottom-0 w-3 bg-gradient-to-b from-primary to-[#818CF8]" />
                  )}
                  
                  <CardContent className="p-0">
                    <div className="flex items-stretch">
                      <div className="flex-1 p-10 md:p-12">
                        <div className="flex items-center justify-between mb-8">
                          <div className="flex items-center gap-4">
                            <div className="px-4 py-1.5 bg-[#F8FAFC] rounded-full text-[11px] font-black text-primary uppercase tracking-[0.2em] border border-slate-100">
                              {q.category || 'General'}
                            </div>
                            <div className="flex items-center gap-2 text-[13px] font-bold text-slate-300">
                              <Clock className="h-4 w-4" />
                              {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                            </div>
                          </div>
                          {!q.is_read && (
                            <motion.div 
                              animate={{ scale: [1, 1.1, 1] }}
                              transition={{ duration: 2, repeat: Infinity }}
                              className="flex items-center gap-3 px-4 py-1.5 bg-primary rounded-full shadow-lg shadow-primary/20"
                            >
                              <Sparkles className="h-4 w-4 text-white" />
                              <span className="text-[11px] font-black text-white uppercase tracking-widest">New Priority</span>
                            </motion.div>
                          )}
                        </div>
                        
                        <p className="text-2xl md:text-3xl font-black leading-tight tracking-tight text-[#0F172A] mb-12 max-w-4xl">
                          &ldquo;{q.message}&rdquo;
                        </p>
                        
                        <div className="flex items-center justify-between pt-10 border-t border-slate-100">
                          <div className="flex items-center gap-3 px-4 py-2 bg-green-50 rounded-2xl border border-green-100">
                            <ShieldCheck className="h-5 w-5 text-green-500" />
                            <span className="text-[12px] font-black text-green-600 uppercase tracking-widest">Gemini Neural Verified</span>
                          </div>
                          <div className="flex gap-4">
                            <Button variant="ghost" size="icon" className="h-14 w-14 rounded-[20px] bg-red-50 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow-sm">
                              <Trash2 className="h-6 w-6" />
                            </Button>
                            <Button variant="gradient" className="h-14 px-10 rounded-[22px] font-black shadow-xl">
                              <Reply className="h-5 w-5 mr-3" />
                              Respond
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="hidden md:flex w-20 items-center justify-center bg-slate-50/30 hover:bg-slate-50 transition-colors cursor-pointer border-l border-slate-100">
                        <ChevronRight className="h-10 w-10 text-slate-200 group-hover:text-primary transition-colors" />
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
