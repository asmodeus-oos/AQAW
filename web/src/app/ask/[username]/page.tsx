'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Send, ShieldCheck, Heart, Sparkles, MessageCircle, Zap } from 'lucide-react';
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
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="h-12 w-12 border-4 border-primary/20 border-t-primary rounded-full"
        />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#F2F2F7] text-center">
        <div className="w-24 h-24 bg-white rounded-full shadow-ios flex items-center justify-center mb-8">
          <MessageCircle className="h-10 w-10 text-[#AEAEB2]" />
        </div>
        <h1 className="text-3xl font-black tracking-tighter mb-4">User not found.</h1>
        <p className="text-[#8E8E93] font-bold max-w-xs mb-10 leading-relaxed">
          The link you followed might be broken or the user has changed their username.
        </p>
        <Button asChild className="rounded-full px-10 h-12 shadow-xl shadow-primary/20">
          <Link href="/">Join AQA Platform</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#F2F2F7]">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        className="w-full max-w-[500px]"
      >
        <Card className="ios-card overflow-hidden shadow-3xl shadow-black/5">
          <div className="h-32 bg-primary relative">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
            <div className="absolute top-6 right-8">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
                <Sparkles className="h-3.5 w-3.5 text-white" />
                <span className="text-[10px] font-black text-white uppercase tracking-widest">AI Secured</span>
              </div>
            </div>
          </div>
          
          <CardHeader className="relative flex flex-col items-center pt-20 pb-10">
            <div className="absolute -top-16">
              <Avatar className="h-32 w-32 border-[8px] border-white shadow-2xl">
                <AvatarImage src={profile.avatar_url} />
                <AvatarFallback className="text-4xl font-black bg-primary text-white">
                  {profile.display_name?.[0] || profile.username?.[0]}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="text-center">
              <CardTitle className="text-3xl font-black tracking-tighter">{profile.display_name}</CardTitle>
              <CardDescription className="text-lg font-bold text-primary mt-1">@{profile.username}</CardDescription>
            </div>
          </CardHeader>

          <CardContent className="px-10 pb-12">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center space-y-8 py-10 text-center"
                >
                  <div className="h-24 w-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center shadow-inner">
                    <Heart className="h-12 w-12 fill-current" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black tracking-tight">Delivered!</h3>
                    <p className="text-[#8E8E93] font-bold mt-2">
                      Your question is now in {profile.display_name?.split(' ')[0]}&apos;s anonymous inbox.
                    </p>
                  </div>
                  <Button onClick={() => setSent(false)} variant="secondary" className="rounded-full px-10 h-14 font-black">
                    Send Another Question
                  </Button>
                </motion.div>
              ) : (
                <form onSubmit={handleSend} className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                      <label className="ios-section-title">Anonymous Message</label>
                      <div className="text-[11px] font-black text-[#8E8E93] bg-white px-2 py-0.5 rounded-full shadow-sm">
                        {message.length} / 500
                      </div>
                    </div>
                    <div className="relative group">
                      <Textarea
                        placeholder={`Ask ${profile.display_name?.split(' ')[0]} something interesting...`}
                        className="min-h-[180px] text-lg font-bold p-8 rounded-[32px] bg-[#FAFAFC] border-none shadow-inner focus:ring-8 focus:ring-primary/5 transition-all"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength={500}
                        required
                      />
                    </div>
                  </div>
                  <Button 
                    className="w-full h-16 rounded-[24px] text-xl font-black shadow-2xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-95" 
                    type="submit" 
                    disabled={sending || !message.trim()}
                  >
                    {sending ? (
                      <span className="flex items-center gap-3">
                         <div className="h-6 w-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                        Delivering...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Send Anonymously <Send className="h-5 w-5 ml-1" />
                      </span>
                    )}
                  </Button>
                </form>
              )}
            </AnimatePresence>
          </CardContent>

          <CardFooter className="justify-center border-t border-[#F2F2F7] bg-[#FAFAFC]/50 p-6">
            <div className="flex items-center gap-2.5 text-[11px] font-black text-[#8E8E93] uppercase tracking-[0.1em]">
              <ShieldCheck className="h-4 w-4 text-green-500" />
              Verified Anonymity & Gemini Shield
            </div>
          </CardFooter>
        </Card>
        
        <div className="mt-14 text-center">
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-white rounded-full shadow-sm hover:shadow-ios-hover transition-all">
            <div className="h-6 w-6 bg-primary rounded-lg flex items-center justify-center">
              <Zap className="text-white h-4 w-4 fill-current" />
            </div>
            <span className="text-[14px] font-black text-[#111111]">Get your own AQA link</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
