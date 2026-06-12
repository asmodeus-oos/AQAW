'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Clock, ChevronRight, Reply, Trash2, ShieldCheck, Search, Filter } from 'lucide-react';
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
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-white rounded-[24px] animate-pulse shadow-sm" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black tracking-tight">Inbox</h2>
          <p className="text-secondary-foreground/50 font-medium">You have {questions.filter(q => !q.is_read).length} unread questions</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary/50" />
            <input 
              type="text" 
              placeholder="Search questions..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 bg-white border-none rounded-full pl-9 pr-4 text-sm shadow-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>
          <Button variant="outline" size="icon" className="h-10 w-10 rounded-full bg-white border-none shadow-sm">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {filteredQuestions.length === 0 ? (
        <Card className="ios-card border-2 border-dashed border-gray-200 bg-transparent shadow-none">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mb-6">
              <MessageSquare className="h-10 w-10 text-secondary/20" />
            </div>
            <h3 className="text-lg font-bold">No questions found</h3>
            <p className="text-secondary-foreground/50 max-w-xs mt-1">
              {searchQuery ? "Try a different search term." : "Your anonymous inbox is empty."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {filteredQuestions.map((q, i) => (
              <motion.div
                key={q.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Card className={cn(
                  "ios-card overflow-hidden group border-2 transition-all active:scale-[0.99]",
                  !q.is_read ? "border-primary/10 shadow-lg shadow-primary/5" : "border-transparent"
                )}>
                  <CardContent className="p-0">
                    <div className="flex items-stretch">
                      <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="px-3 py-1 bg-[#F2F2F7] rounded-full text-[11px] font-bold text-secondary-foreground/60 uppercase tracking-wider">
                                {q.category || 'General'}
                              </div>
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-secondary-foreground/40">
                                <Clock className="h-3.5 w-3.5" />
                                {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                              </div>
                            </div>
                            {!q.is_read && (
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-primary uppercase">New</span>
                                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                              </div>
                            )}
                          </div>
                          
                          <p className="text-xl sm:text-2xl font-bold leading-tight tracking-tight text-[#1C1C1E]">
                            &ldquo;{q.message}&rdquo;
                          </p>
                        </div>
                        
                        <div className="flex items-center justify-between mt-8">
                          <div className="flex items-center gap-2 text-[11px] text-green-600 font-bold uppercase tracking-tight bg-green-50 px-2 py-1 rounded-lg">
                            <ShieldCheck className="h-3.5 w-3.5" /> Gemini Protected
                          </div>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-destructive/5 hover:text-destructive transition-colors">
                              <Trash2 className="h-5 w-5" />
                            </Button>
                            <Button className="h-10 px-6 rounded-full font-bold shadow-md shadow-primary/10">
                              <Reply className="h-4 w-4 mr-2" />
                              Reply
                            </Button>
                          </div>
                        </div>
                      </div>
                      <div className="hidden sm:flex w-14 items-center justify-center bg-[#F2F2F7] hover:bg-[#E5E5EA] transition-colors cursor-pointer border-l border-white/10">
                        <ChevronRight className="h-6 w-6 text-[#1C1C1E]/30" />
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
