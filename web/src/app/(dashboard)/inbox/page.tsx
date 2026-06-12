'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Clock, ChevronRight, Reply, Trash2, ShieldCheck, Search, Filter, Sparkles, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export default function InboxPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const supabase = createClient();

  useEffect(() => {
    const fetchQuestions = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('questions')
        .select('*, replies(*)')
        .eq('receiver_id', user.id)
        .order('created_at', { ascending: false });

      setQuestions(data || []);
      setLoading(false);
    };

    fetchQuestions();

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

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 bg-white/50 rounded-[40px] animate-pulse border border-white" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      {/* Dynamic Inbox Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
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
