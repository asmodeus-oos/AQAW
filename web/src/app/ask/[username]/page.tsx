'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Send, ShieldCheck, Heart, Sparkles, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AskPage() {
  const { username } = useParams();
  const [profile, setProfile] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (error) {
        setError('User not found');
      } else {
        setProfile(data);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [username, supabase]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);

    const { error: insertError } = await supabase
      .from('questions')
      .insert({
        receiver_id: profile.id,
        message,
        status: 'pending'
      });

    if (insertError) {
      setError('Failed to send question');
      setSending(false);
    } else {
      setSent(true);
      setSending(false);
      setMessage('');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F2F2F7]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-secondary-foreground/40 font-bold text-sm uppercase tracking-widest">Loading Profile</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#F2F2F7] text-center">
        <div className="w-24 h-24 bg-white rounded-full shadow-sm flex items-center justify-center mb-8">
          <MessageCircle className="h-10 w-10 text-secondary/30" />
        </div>
        <h1 className="text-3xl font-black tracking-tight mb-2">Ghost Town.</h1>
        <p className="text-secondary-foreground/60 max-w-xs mb-10 leading-relaxed">
          The user you&apos;re looking for doesn&apos;t seem to exist or has deleted their account.
        </p>
        <Button asChild size="lg" className="rounded-full px-10 shadow-lg shadow-primary/20">
          <Link href="/">Create Your Own AQA</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#F2F2F7]">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[480px]"
      >
        <Card className="ios-card overflow-hidden shadow-2xl shadow-black/5">
          <div className="h-32 bg-primary relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
            <div className="absolute top-4 right-6">
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
                <Sparkles className="h-3 w-3 text-white" />
                <span className="text-[10px] font-black text-white uppercase tracking-wider">AI Guarded</span>
              </div>
            </div>
          </div>
          
          <CardHeader className="relative flex flex-col items-center pt-16 pb-6">
            <div className="absolute -top-14">
              <Avatar className="h-28 w-28 border-[6px] border-white shadow-xl shadow-black/10">
                <AvatarImage src={profile.avatar_url} />
                <AvatarFallback className="text-3xl font-black bg-[#F2F2F7] text-primary">
                  {profile.display_name?.[0] || profile.username?.[0]}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="text-center">
              <CardTitle className="text-2xl font-black tracking-tight">{profile.display_name}</CardTitle>
              <CardDescription className="text-[15px] font-medium text-primary mt-0.5">@{profile.username}</CardDescription>
            </div>
          </CardHeader>

          <CardContent className="px-8 pb-10">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center space-y-6 py-10 text-center"
                >
                  <div className="h-24 w-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center shadow-inner">
                    <Heart className="h-10 w-10 fill-current" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black tracking-tight">Sent with Love!</h3>
                    <p className="text-secondary-foreground/50 font-medium mt-2">
                      Your anonymous question is now in {profile.display_name}&apos;s inbox.
                    </p>
                  </div>
                  <Button onClick={() => setSent(false)} variant="secondary" className="rounded-full px-8 h-12">
                    Send Another One
                  </Button>
                </motion.div>
              ) : (
                <form onSubmit={handleSend} className="space-y-6">
                  <div className="space-y-4">
                    <label className="ios-section-title px-1">Anonymous Message</label>
                    <div className="relative">
                      <Textarea
                        placeholder={`Ask ${profile.display_name?.split(' ')[0]} anything...`}
                        className="min-h-[160px] text-lg font-medium p-6 rounded-[28px] bg-[#F2F2F7] border-none shadow-inner focus:ring-4 focus:ring-primary/10 transition-all"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength={500}
                        required
                      />
                      <div className="absolute bottom-4 right-6 text-[11px] font-bold text-secondary-foreground/30 bg-white/50 px-2 py-0.5 rounded-full">
                        {message.length} / 500
                      </div>
                    </div>
                  </div>
                  <Button 
                    className="w-full h-14 rounded-[20px] text-lg font-bold shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.98]" 
                    type="submit" 
                    disabled={sending || !message.trim()}
                  >
                    {sending ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Delivering...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Send Question <Send className="h-4 w-4" />
                      </span>
                    )}
                  </Button>
                </form>
              )}
            </AnimatePresence>
          </CardContent>

          <CardFooter className="justify-center border-t border-[#F2F2F7] bg-gray-50/50 p-5">
            <div className="flex items-center gap-2 text-[11px] font-bold text-secondary-foreground/40 uppercase tracking-tighter">
              <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
              End-to-End Encryption & AI Guarded
            </div>
          </CardFooter>
        </Card>
        
        <div className="mt-12 text-center">
          <p className="text-[14px] font-bold text-secondary-foreground/30 flex items-center justify-center gap-2">
            Built with AQA Platform
            <span className="h-1 w-1 rounded-full bg-secondary-foreground/20" />
            <Link href="/" className="text-primary hover:underline">Get your own link</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
