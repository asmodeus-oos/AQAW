'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Share2, ExternalLink, MessageSquare, Eye, CheckCircle, TrendingUp, Instagram, Twitter, ArrowUpRight } from 'lucide-react';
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
    <div className="space-y-10 pb-20">
      {/* Premium Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: 'Total Views', value: analytics?.profile_views || 0, icon: Eye, color: 'bg-blue-500', trend: '+12%' },
          { label: 'New Questions', value: analytics?.questions_received || 0, icon: MessageSquare, color: 'bg-orange-500', trend: '+5%' },
          { label: 'Public Replies', value: analytics?.answers_posted || 0, icon: CheckCircle, color: 'bg-green-500', trend: '+8%' }
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="ios-card group border-none">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className={`h-12 w-12 rounded-[16px] ${stat.color} flex items-center justify-center shadow-lg shadow-black/5`}>
                    <stat.icon className="text-white h-6 w-6" />
                  </div>
                  <div className="flex items-center gap-1 text-[13px] font-black text-green-500 bg-green-50 px-3 py-1 rounded-full">
                    <ArrowUpRight className="h-3 w-3" />
                    {stat.trend}
                  </div>
                </div>
                <div>
                  <p className="text-[13px] font-black text-[#8E8E93] uppercase tracking-[0.1em]">{stat.label}</p>
                  <p className="text-4xl font-black tracking-tighter mt-2">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Modern Action Panel */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="ios-card bg-primary text-white overflow-hidden relative shadow-3xl shadow-primary/20">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white opacity-5 rounded-full -mr-32 -mt-32 blur-[100px] pointer-events-none" />
          
          <CardHeader className="p-10 md:p-14 relative z-10">
            <CardTitle className="text-3xl md:text-5xl font-black tracking-tighter leading-none mb-4">You&apos;re live.</CardTitle>
            <CardDescription className="text-white/60 text-lg md:text-xl font-bold max-w-xl">
              Copy your unique permanent link and start receiving anonymous questions from your audience.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="px-10 md:px-14 pb-4 relative z-10">
            <div className="flex flex-col md:flex-row items-stretch gap-4">
              <div className="flex-1 flex items-center gap-4 px-6 py-5 bg-white/10 rounded-[22px] border border-white/10 backdrop-blur-md group hover:bg-white/15 transition-all">
                <ExternalLink className="h-5 w-5 text-white/40" />
                <span className="flex-1 font-mono text-[16px] text-white truncate select-all">{shareLink}</span>
              </div>
              <Button
                size="lg"
                className="h-[64px] px-10 rounded-[22px] bg-white text-primary text-lg font-black hover:bg-[#F2F2F7] active:scale-95 transition-all shadow-xl"
                onClick={copyToClipboard}
              >
                {copied ? (
                  <span className="flex items-center gap-2"><CheckCircle className="h-5 w-5" /> Copied</span>
                ) : (
                  <span className="flex items-center gap-2"><Copy className="h-5 w-5" /> Copy Link</span>
                )}
              </Button>
            </div>
          </CardContent>
          
          <CardFooter className="px-10 md:px-14 py-8 bg-black/10 flex flex-wrap gap-4 border-t border-white/5 relative z-10">
             <Button variant="ghost" className="rounded-full h-10 px-6 text-white hover:bg-white/10 border border-white/10 font-bold text-sm">
               <Instagram className="h-4 w-4 mr-2" /> Instagram Story
             </Button>
             <Button variant="ghost" className="rounded-full h-10 px-6 text-white hover:bg-white/10 border border-white/10 font-bold text-sm">
               <Twitter className="h-4 w-4 mr-2" /> Post Update
             </Button>
             <Button variant="ghost" className="rounded-full h-10 px-6 text-white hover:bg-white/10 font-bold text-sm ml-auto" asChild>
                <a href={`/ask/${profile?.username}`} target="_blank">
                  Preview Public Page <ArrowUpRight className="h-4 w-4 ml-1" />
                </a>
             </Button>
          </CardFooter>
        </Card>
      </motion.div>

      {/* Activity & Strategy */}
      <div className="grid gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <div className="ios-section-title px-2 mb-6">Recent Activity</div>
          <Card className="ios-card min-h-[400px] flex flex-col items-center justify-center p-12 text-center bg-white/50 border-2 border-dashed border-[#E5E5EA]">
            <div className="w-24 h-24 bg-white rounded-[32px] shadow-sm flex items-center justify-center mb-8 border border-[#F2F2F7]">
              <MessageSquare className="h-10 w-10 text-[#AEAEB2]" />
            </div>
            <h3 className="text-xl font-black tracking-tight mb-2">Silent for now.</h3>
            <p className="text-[#8E8E93] font-bold max-w-[280px] leading-relaxed mb-10">
              Your inbox is empty. Share your link to get the conversation started.
            </p>
            <Button variant="secondary" className="rounded-full h-12 px-8 font-black" onClick={copyToClipboard}>
              Copy My Ask Link
            </Button>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
          <div className="ios-section-title px-2 mb-6">Engagement Strategy</div>
          <div className="space-y-4">
            {[
              { id: '1', title: 'Permanent Link', desc: 'Add your AQA link to your bio. It increases visibility by 400%.', icon: '💎', color: 'bg-blue-50' },
              { id: '2', title: 'Daily Interaction', desc: 'Share your favorite questions to Stories. It encourages others to ask.', icon: '✨', color: 'bg-purple-50' },
              { id: '3', title: 'Instant Response', desc: 'Enable push notifications to reply while the moment is fresh.', icon: '🔔', color: 'bg-orange-50' }
            ].map((strategy) => (
              <Card key={strategy.id} className="ios-card group hover:bg-white transition-all hover:shadow-ios-hover cursor-default">
                <CardContent className="p-6 flex items-start gap-6">
                  <div className={`h-14 w-14 ${strategy.color} rounded-[18px] flex items-center justify-center text-2xl shadow-sm border border-white shrink-0 group-hover:scale-110 transition-transform`}>
                    {strategy.icon}
                  </div>
                  <div className="flex-1 pt-1">
                    <h4 className="text-[17px] font-black tracking-tight mb-1">{strategy.title}</h4>
                    <p className="text-[14px] text-[#8E8E93] font-bold leading-tight">{strategy.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
