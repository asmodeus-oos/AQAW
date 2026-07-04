'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, ArrowLeft, Zap, MessageSquare, Share2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

export default function PublicReplyPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchReply = async () => {
      if (!id) return;

      const { data: replyData, error: replyError } = await supabase
        .from('replies')
        .select(`
          id,
          reply,
          created_at,
          visibility,
          question_id,
          questions!inner(
            id,
            message,
            receiver_id,
            profiles!inner(
              username,
              display_name,
              avatar_url
            )
          )
        `)
        .eq('id', id)
        .single();

      if (replyError || !replyData) {
        setError('Reply not found or is private.');
        setLoading(false);
        return;
      }

      if (replyData.visibility === 'private') {
        setError('This reply is private.');
        setLoading(false);
        return;
      }

      setData({
        ...replyData,
        profile: (replyData as any).questions?.profiles || (replyData as any).questions?.[0]?.profiles
      });
      setLoading(false);
    };

    fetchReply();
  }, [id, supabase]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh] bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-textSecondary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[100dvh] p-6 bg-background text-center">
        <h1 className="text-display mb-4">Not Found</h1>
        <p className="text-body max-w-sm mb-8">{error}</p>
        <Button onClick={() => router.back()} size="lg" className="rounded-full">
          Go Back
        </Button>
      </div>
    );
  }

  const { profile, questions } = data;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Reply from ${profile.display_name || profile.username}`,
          text: `Q: ${questions.message}\n\nA: ${data.reply}`,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      {/* Background Gradient Effect */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[50%] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-secondary/10 blur-[120px]" />
      </div>

      <header className="px-6 h-[72px] flex items-center bg-transparent relative z-10">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full h-10 w-10 bg-surface/50 backdrop-blur-md">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="ml-auto">
          <Button variant="outline" size="sm" onClick={handleShare} className="rounded-full bg-surface/50 backdrop-blur-md border-border shadow-sm">
            <Share2 className="h-4 w-4 mr-2" /> Share
          </Button>
        </div>
      </header>

      <main className="flex-1 relative z-10 flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="w-full max-w-lg"
        >
          <div className="aqa-card p-6 md:p-8">
            {/* The Question */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-8 w-8 rounded-full bg-surface-tertiary flex items-center justify-center">
                  <MessageSquare className="h-4 w-4 text-textSecondary" />
                </div>
                <span className="text-label text-textSecondary">Anonymous asked</span>
              </div>
              <p className="text-h2 font-medium text-textPrimary pl-10 leading-snug">
                {questions.message}
              </p>
            </div>
            
            <div className="w-full h-px bg-border/50 my-6" />

            {/* The Reply */}
            <div>
              <Link href={`/ask/${profile.username}`} className="flex items-center gap-3 mb-4 group inline-flex">
                <Avatar className="h-10 w-10 border-2 border-transparent group-hover:border-primary transition-colors">
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback>{profile.username?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-[15px] font-semibold text-textPrimary group-hover:text-primary transition-colors">
                    {profile.display_name || profile.username}
                  </div>
                  <div className="text-caption text-textSecondary">
                    @{profile.username} • {formatDistanceToNow(new Date(data.created_at), { addSuffix: true })}
                  </div>
                </div>
              </Link>
              <p className="text-body text-textPrimary whitespace-pre-wrap leading-relaxed pl-13">
                {data.reply}
              </p>
            </div>
          </div>
          
          <div className="mt-8 flex justify-center">
             <Link href={`/ask/${profile.username}`} className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary text-white text-[15px] font-semibold shadow-ios hover:scale-105 transition-transform">
               Ask @{profile.username} a question
             </Link>
          </div>
        </motion.div>
      </main>

      <footer className="py-6 text-center relative z-10 mt-auto">
        <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-[13px] font-semibold text-textSecondary hover:text-textPrimary transition-colors shadow-sm">
          <Zap className="h-4 w-4" /> Powered by AQA
        </Link>
      </footer>
    </div>
  );
}
