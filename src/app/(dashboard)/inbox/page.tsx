'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Clock, ChevronRight, Reply, Trash2, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export default function InboxPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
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

    // Set up Realtime subscription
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

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-white rounded-card animate-pulse border border-border" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Your Questions</h2>
        <div className="text-sm text-secondary">
          {questions.length} questions
        </div>
      </div>

      {questions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center">
            <div className="p-4 bg-muted rounded-full mb-4">
              <MessageSquare className="h-12 w-12 text-secondary/50" />
            </div>
            <h3 className="text-lg font-semibold">Empty Inbox</h3>
            <p className="text-secondary max-w-xs">
              When people send you anonymous questions, they will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {questions.map((q) => (
            <Card key={q.id} className={cn("overflow-hidden group", !q.is_read && "border-accent/50 shadow-soft")}>
              <CardContent className="p-0">
                <div className="flex items-stretch min-h-[120px]">
                  <div className={cn("w-1.5", !q.is_read ? "bg-accent" : "bg-transparent")} />
                  <div className="flex-1 p-6 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-medium text-secondary">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                          <span className="px-2 py-0.5 bg-accent/10 text-accent rounded-full text-[10px] uppercase tracking-wider">
                            {q.category || 'General'}
                          </span>
                        </div>
                        {!q.is_read && (
                          <span className="flex h-2 w-2 rounded-full bg-accent" />
                        )}
                      </div>
                      <p className="text-lg font-medium leading-relaxed italic">
                        &ldquo;{q.message}&rdquo;
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-border opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="flex items-center gap-1 text-[10px] text-green-600 font-bold uppercase tracking-tighter">
                        <ShieldCheck className="h-3 w-3" /> AI Protected
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" className="h-8 text-secondary hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Button size="sm" className="h-8 gap-2">
                          <Reply className="h-4 w-4" />
                          Reply
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="w-12 flex items-center justify-center bg-accent/5 hover:bg-accent/10 transition-colors cursor-pointer">
                    <ChevronRight className="h-6 w-6 text-accent" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
