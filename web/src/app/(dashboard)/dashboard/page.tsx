'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Share2, ExternalLink, MessageSquare, Eye, CheckCircle, TrendingUp, Instagram, Twitter, ArrowUpRight, Sparkles, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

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
    <div className="space-y-12 pb-20">
      {/* Immersive Metric Cards */}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: 'Impressions', value: analytics?.profile_views || 0, icon: Eye, gradient: 'from-blue-500 to-indigo-600', color: 'text-blue-500' },
          { label: 'Submissions', value: analytics?.questions_received || 0, icon: MessageSquare, gradient: 'from-orange-500 to-rose-600', color: 'text-orange-500' },
          { label: 'Conversion', value: analytics?.answers_posted || 0, icon: CheckCircle, gradient: 'from-emerald-500 to-teal-600', color: 'text-emerald-500' }
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.1, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <Card className="premium-card group border-none relative overflow-hidden bg-white/50 backdrop-blur-sm">
              <div className={cn("absolute top-0 right-0 w-32 h-32 opacity-5 rounded-full -mr-16 -mt-16 bg-gradient-to-br transition-transform duration-700 group-hover:scale-150", stat.gradient)} />
              <CardContent className="p-10">
                <div className="flex items-center justify-between mb-8">
                  <div className={cn("h-14 w-14 rounded-[20px] flex items-center justify-center shadow-xl shadow-black/5 border border-white transition-all group-hover:scale-110 duration-500", stat.color, "bg-white")}>
                    <stat.icon className="h-7 w-7" />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 rounded-full text-[12px] font-black text-green-500 shadow-sm border border-green-100">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    2.4%
                  </div>
                </div>
                <div>
                  <h4 className="text-[13px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{stat.label}</h4>
                  <p className="text-5xl font-black tracking-tighter text-[#0F172A]">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Kinetic Launch Panel */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        <Card className="premium-card bg-[#0F172A] text-white border-none shadow-3xl relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none overflow-hidden">
             <div className="absolute -top-1/2 -right-1/4 w-full h-full bg-primary rounded-full blur-[120px] animate-pulse" />
             <div className="absolute -bottom-1/2 -left-1/4 w-full h-full bg-purple-500 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
          </div>
          
          <div className="grid lg:grid-cols-5 items-stretch relative z-10">
             <div className="lg:col-span-3 p-10 md:p-16 border-b lg:border-b-0 lg:border-r border-white/5">
                <div className="flex items-center gap-3 mb-6">
                   <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_#22c55e]" />
                   <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Live Connection</span>
                </div>
                <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-[0.9] mb-8">Launch your <br /> permanent studio.</h2>
                <p className="text-slate-400 text-lg md:text-xl font-bold max-w-lg mb-12">
                   Your unique AQA link is ready for deployment. Share it to start the conversation.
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
             
             <div className="lg:col-span-2 p-10 md:p-16 flex flex-col justify-between bg-white/5">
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

      {/* Global Activity Feed */}
      <div className="grid gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
          <div className="flex items-center justify-between mb-8 px-2">
             <div className="flex items-center gap-3">
               <Activity className="h-5 w-5 text-primary" />
               <h3 className="ios-section-title pt-1">Activity Stream</h3>
             </div>
             <span className="text-[11px] font-black text-slate-400 bg-white px-2 py-0.5 rounded-full shadow-sm">Updated 1m ago</span>
          </div>
          <Card className="premium-card min-h-[440px] flex flex-col items-center justify-center p-16 text-center bg-white/40 border-none">
            <div className="w-28 h-28 bg-white rounded-[40px] shadow-premium flex items-center justify-center mb-10 border border-white group relative">
               <motion.div 
                 animate={{ scale: [1, 1.1, 1] }} 
                 transition={{ duration: 2, repeat: Infinity }}
                 className="absolute inset-0 bg-primary/5 rounded-[40px] -z-10" 
               />
               <Sparkles className="h-10 w-10 text-slate-200" />
            </div>
            <h3 className="text-2xl font-black tracking-tighter mb-4 text-[#0F172A]">Awaiting Input.</h3>
            <p className="text-slate-400 font-bold max-w-[300px] leading-relaxed mb-12 text-lg">
              Your interaction stream is currently offline. Deploy your link to activate.
            </p>
            <Button variant="secondary" className="rounded-full h-14 px-12 font-black text-[16px] shadow-sm" onClick={copyToClipboard}>
              Deploy Ask Link
            </Button>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
          <div className="ios-section-title px-2 mb-8 mt-1">Growth Protocol</div>
          <div className="space-y-6">
            {[
              { id: '1', title: 'Permanent Integration', desc: 'Add link to bio. Verified creators see 8x higher volume.', icon: '💎', color: 'from-blue-400 to-blue-600' },
              { id: '2', title: 'Visual Socials', desc: 'Share answers with high-end templates to boost curiosity.', icon: '⚡️', color: 'from-amber-400 to-orange-600' },
              { id: '3', title: 'Neural Response', desc: 'Active workspaces generate 120% more engagement.', icon: '🧠', color: 'from-purple-400 to-indigo-600' }
            ].map((strategy) => (
              <Card key={strategy.id} className="premium-card group hover:bg-white transition-all bg-white/50 border-none cursor-default">
                <CardContent className="p-8 flex items-start gap-8">
                  <div className={cn("h-20 w-20 bg-gradient-to-br rounded-[28px] flex items-center justify-center text-3xl shadow-2xl border-4 border-white shrink-0 group-hover:scale-110 transition-transform duration-500", strategy.color)}>
                    {strategy.icon}
                  </div>
                  <div className="flex-1 pt-2">
                    <h4 className="text-[20px] font-black tracking-tighter text-[#0F172A] mb-2 leading-none">{strategy.title}</h4>
                    <p className="text-[15px] text-slate-400 font-bold leading-tight">{strategy.desc}</p>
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
