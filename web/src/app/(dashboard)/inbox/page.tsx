'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Clock, ChevronRight, Reply, Trash2, ShieldCheck, Search, Filter, Sparkles } from 'lucide-react';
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
      <div className="max-w-4xl mx-auto space-y-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-40 bg-white rounded-[32px] animate-pulse shadow-sm" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header & Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h2 className="text-4xl font-black tracking-tighter">Your Inbox</h2>
          <p className="text-[#8E8E93] font-bold mt-2">You have {questions.filter(q => !q.is_read).length} new anonymous questions</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E93] group-focus-within:text-primary transition-colors" />
            <input 
              type="text" 
              placeholder="Search messages..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 bg-white border-none rounded-full pl-11 pr-6 text-sm font-bold shadow-sm focus:ring-4 focus:ring-primary/5 outline-none w-full md:w-64 transition-all"
            />
          </div>
          <Button variant="outline" size="icon" className="h-12 w-12 rounded-full bg-white border-none shadow-sm">
            <Filter className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {filteredQuestions.length === 0 ? (
        <Card className="ios-card bg-transparent border-2 border-dashed border-[#E5E5EA] shadow-none py-20">
          <CardContent className="flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-white rounded-[28px] shadow-sm flex items-center justify-center mb-6">
              <MessageSquare className="h-10 w-10 text-[#AEAEB2]" />
            </div>
            <h3 className="text-xl font-black tracking-tight">Empty for now.</h3>
            <p className="text-[#8E8E93] font-bold max-w-xs mt-2">
              {searchQuery ? "No matches found for your search." : "When you receive questions, they will appear here beautifully."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          <AnimatePresence mode="popLayout">
            {filteredQuestions.map((q) => (
              <motion.div
                key={q.id}
                layout
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <Card className={cn(
                  "ios-card group relative overflow-hidden transition-all active:scale-[0.99]",
                  !q.is_read ? "ring-2 ring-primary/5 shadow-xl shadow-primary/5" : "bg-white/80"
                )}>
                  {!q.is_read && (
                    <div className="absolute top-0 left-0 bottom-0 w-2 bg-primary" />
                  )}
                  
                  <CardContent className="p-0">
                    <div className="flex items-stretch">
                      <div className="flex-1 p-8 sm:p-10">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="px-3 py-1 bg-[#F2F2F7] rounded-full text-[10px] font-black text-primary uppercase tracking-widest">
                              {q.category || 'General'}
                            </div>
                            <div className="flex items-center gap-2 text-[12px] font-bold text-[#8E8E93]">
                              <Clock className="h-3.5 w-3.5" />
                              {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                            </div>
                          </div>
                          {!q.is_read && (
                            <span className="flex items-center gap-2 px-2.5 py-1 bg-primary/10 rounded-full">
                              <Sparkles className="h-3 w-3 text-primary" />
                              <span className="text-[10px] font-black text-primary uppercase tracking-tighter">New</span>
                            </span>
                          )}
                        </div>
                        
                        <p className="text-xl sm:text-2xl font-black leading-tight tracking-tight text-[#111111] mb-10">
                          &ldquo;{q.message}&rdquo;
                        </p>
                        
                        <div className="flex items-center justify-between border-t border-[#F2F2F7] pt-8">
                          <div className="flex items-center gap-2 text-[11px] font-black text-green-500 uppercase tracking-tighter bg-green-50 px-3 py-1.5 rounded-xl">
                            <ShieldCheck className="h-4 w-4" /> AI Verified
                          </div>
                          <div className="flex gap-3">
                            <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full hover:bg-destructive/5 hover:text-destructive transition-colors">
                              <Trash2 className="h-5 w-5" />
                            </Button>
                            <Button className="h-11 px-8 rounded-full font-black shadow-lg shadow-primary/10">
                              <Reply className="h-4 w-4 mr-2" />
                              Reply
                            </Button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="hidden sm:flex w-16 items-center justify-center bg-[#F2F2F7]/30 hover:bg-[#F2F2F7] transition-colors cursor-pointer border-l border-[#F2F2F7]">
                        <ChevronRight className="h-8 w-8 text-[#AEAEB2] group-hover:text-primary transition-colors" />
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
