'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Share2, ExternalLink, MessageSquare, Eye, CheckCircle, TrendingUp, Instagram } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, analyticsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('analytics').select('*').eq('user_id', user.id).single()
      ]);

      setProfile(profileRes.data);
      setAnalytics(analyticsRes.data);
    };

    fetchData();
  }, [supabase]);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'aqaw.vercel.app';
  const shareLink = `${appUrl.replace(/^https?:\/\//, '')}/ask/${profile?.username}`;

  const copyToClipboard = () => {
    const fullUrl = appUrl.startsWith('http') ? `${appUrl}/ask/${profile?.username}` : `https://${appUrl}/ask/${profile?.username}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: 'Profile Views', value: analytics?.profile_views || 0, icon: Eye, color: 'text-blue-500' },
          { label: 'Total Questions', value: analytics?.questions_received || 0, icon: MessageSquare, color: 'text-purple-500' },
          { label: 'Answers Posted', value: analytics?.answers_posted || 0, icon: CheckCircle, color: 'text-green-500' }
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="ios-card group hover:scale-[1.02] transition-transform cursor-default">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2 rounded-xl bg-gray-50 ${stat.color} transition-colors group-hover:bg-white`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-1 text-[12px] font-bold text-green-500 bg-green-50 px-2 py-0.5 rounded-full">
                    <TrendingUp className="h-3 w-3" />
                    +0%
                  </div>
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-secondary-foreground/50 uppercase tracking-wider">{stat.label}</p>
                  <p className="text-3xl font-black tracking-tight mt-1">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Share Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="ios-card bg-primary text-white border-none shadow-2xl shadow-primary/20 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
          <CardHeader className="p-8">
            <CardTitle className="text-2xl font-bold">Your link is ready.</CardTitle>
            <CardDescription className="text-white/70 text-lg max-w-md mt-2">
              Share your unique link on Instagram, Twitter, or anywhere to start receiving anonymous questions.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="flex flex-col sm:flex-row items-stretch gap-3">
              <div className="flex-1 flex items-center gap-3 px-5 py-4 bg-white/10 rounded-[18px] border border-white/20 backdrop-blur-sm group transition-all hover:bg-white/15">
                <span className="text-white/50"><ExternalLink className="h-4 w-4" /></span>
                <span className="flex-1 font-mono text-[15px] truncate select-all">{shareLink}</span>
              </div>
              <Button
                size="lg"
                className="h-[60px] sm:h-auto px-8 rounded-[18px] bg-white text-primary hover:bg-white/90 font-bold transition-all active:scale-95"
                onClick={copyToClipboard}
              >
                {copied ? <CheckCircle className="h-5 w-5 mr-2" /> : <Copy className="h-5 w-5 mr-2" />}
                {copied ? 'Copied!' : 'Copy Link'}
              </Button>
            </div>
          </CardContent>
          <CardFooter className="px-8 py-6 bg-black/5 flex flex-wrap gap-4 border-t border-white/5">
            <Button variant="ghost" className="h-10 rounded-full text-white hover:bg-white/10 gap-2 font-bold border border-white/10">
              <Instagram className="h-4 w-4" />
              Share to Instagram
            </Button>
            <Button
              variant="ghost"
              className="h-10 rounded-full text-white hover:bg-white/10 gap-2 font-bold"
              asChild
            >
              <a href={`/ask/${profile?.username}`} target="_blank">
                <ExternalLink className="h-4 w-4" />
                Preview Public Page
              </a>
            </Button>
          </CardFooter>
        </Card>
      </motion.div>

      {/* Main Grid */}
      <div className="grid gap-8 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="ios-card h-full flex flex-col">
            <CardHeader className="p-8">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">Recent Questions</CardTitle>
                  <CardDescription className="mt-1">You have 0 unread messages.</CardDescription>
                </div>
                <Button variant="ghost" className="h-8 w-8 p-0 rounded-full bg-gray-50">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <div className="w-20 h-20 bg-[#F2F2F7] rounded-3xl flex items-center justify-center mb-6">
                <MessageSquare className="h-10 w-10 text-secondary/30" />
              </div>
              <h3 className="text-[17px] font-bold tracking-tight">No questions yet</h3>
              <p className="text-secondary-foreground/50 text-[15px] max-w-[240px] mt-2 mb-8">
                Your inbox is waiting for its first anonymous message.
              </p>
              <Button variant="secondary" size="lg" className="rounded-full px-8" onClick={copyToClipboard}>
                Copy My Link
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-4"
        >
          <div className="ios-section-title px-2">Growth Strategy</div>
          {[
            { id: '1', title: 'Add link to your bio', desc: 'Creators see 3x more engagement when the link is permanent.', icon: '📱' },
            { id: '2', title: 'Post to your Stories', desc: 'Regular updates keep your audience curious and engaged.', icon: '✨' },
            { id: '3', title: 'Turn on notifications', desc: 'Reply instantly to keep the conversation flowing.', icon: '🔔' }
          ].map((tip) => (
            <Card key={tip.id} className="ios-card group hover:bg-gray-50 transition-colors">
              <CardContent className="p-5 flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform">
                  {tip.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-[16px] tracking-tight">{tip.title}</h4>
                  <p className="text-[14px] text-secondary-foreground/60 leading-snug mt-0.5">{tip.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
