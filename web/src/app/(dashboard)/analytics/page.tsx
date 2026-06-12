'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart,
  Area
} from 'recharts';
import { TrendingUp, Users, MessageSquare, Share2, ArrowUpRight, Target, Globe, Zap, Fingerprint, PieChart, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const mockDailyTrends = [
  { name: 'Mon', views: 40, questions: 12 },
  { name: 'Tue', views: 30, questions: 18 },
  { name: 'Wed', views: 65, questions: 25 },
  { name: 'Thu', views: 45, questions: 15 },
  { name: 'Fri', views: 90, questions: 32 },
  { name: 'Sat', views: 120, questions: 45 },
  { name: 'Sun', views: 80, questions: 28 },
];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchAnalytics = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('analytics')
        .select('*')
        .eq('user_id', user.id)
        .single();
      
      setAnalytics(data);
    };

    fetchAnalytics();
  }, [supabase]);

  const engagementRate = analytics?.profile_views > 0 
    ? ((analytics.questions_received / analytics.profile_views) * 100).toFixed(1) 
    : 0;

  return (
    <div className="space-y-16 pb-24">
      {/* Immersive Analytics Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
             <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
                <PieChart className="text-white h-5 w-5" />
             </div>
             <span className="text-[13px] font-black uppercase tracking-[0.3em] text-primary">Audience Intelligence</span>
          </div>
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-[#0F172A]">Metrics.</h2>
          <p className="text-slate-400 font-bold text-xl md:text-2xl max-w-2xl leading-relaxed">
             Deep dive into your social performance and interaction velocity.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white p-2 rounded-[24px] shadow-premium border border-slate-50">
           <div className="px-6 py-3 bg-slate-50 rounded-[18px] flex items-center gap-3">
              <Fingerprint className="h-5 w-5 text-primary" />
              <span className="text-[14px] font-black text-[#0F172A]">Anonymous Tracking</span>
           </div>
        </div>
      </header>

      {/* High-Fidelity Stats Grid */}
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Network Reach', value: analytics?.profile_views || 0, icon: Globe, gradient: 'from-blue-500 to-indigo-600', trend: '+18%' },
          { label: 'Active Signals', value: analytics?.questions_received || 0, icon: MessageSquare, gradient: 'from-purple-500 to-fuchsia-600', trend: '+12%' },
          { label: 'Interact Rate', value: `${engagementRate}%`, icon: Target, gradient: 'from-orange-500 to-rose-600', trend: '+4%' },
          { label: 'Studio Shares', value: '24', icon: Share2, gradient: 'from-emerald-500 to-teal-600', trend: '+9%' }
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="premium-card border-none shadow-2xl relative overflow-hidden group h-full bg-white">
              <div className={cn("absolute top-0 right-0 w-32 h-32 opacity-[0.03] rounded-full -mr-16 -mt-16 bg-gradient-to-br transition-transform duration-700 group-hover:scale-150", item.gradient)} />
              <CardContent className="p-10">
                <div className="flex items-center justify-between mb-8">
                  <div className="h-14 w-14 bg-slate-50 rounded-[20px] flex items-center justify-center border border-white shadow-inner">
                    <item.icon className="h-6 w-6 text-slate-300" />
                  </div>
                  <div className="text-right">
                    <div className="flex items-center text-green-500 text-[14px] font-black">
                      <ArrowUpRight className="h-4 w-4 mr-0.5" />
                      {item.trend}
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-[13px] font-black text-slate-300 uppercase tracking-widest block">{item.label}</span>
                  <span className="text-5xl font-black tracking-tighter text-[#0F172A]">{item.value}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Charts Region (Immersive) */}
      <div className="grid gap-12 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="premium-card overflow-hidden bg-white/80 backdrop-blur-sm border-none shadow-3xl">
            <CardHeader className="p-12 pb-0">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <h3 className="text-3xl font-black tracking-tighter">Impression Flow</h3>
                  <p className="text-slate-400 font-bold">Daily profile interaction velocity</p>
                </div>
                <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center border border-blue-100">
                  <Activity className="h-6 w-6 text-blue-500" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="h-[440px] p-8 pt-12">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockDailyTrends}>
                  <defs>
                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#CBD5E1', fontWeight: 900 }} dy={15} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#CBD5E1', fontWeight: 900 }} dx={-15} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '24px', border: 'none', boxShadow: '0 30px 60px rgba(0,0,0,0.3)', padding: '20px' }}
                    itemStyle={{ color: '#fff', fontWeight: 900, fontSize: '16px' }}
                    labelStyle={{ color: '#6366F1', fontWeight: 900, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '2px' }}
                    cursor={{ stroke: '#6366F1', strokeWidth: 2, strokeDasharray: '5 5' }}
                  />
                  <Area type="monotone" dataKey="views" stroke="#6366F1" strokeWidth={5} fillOpacity={1} fill="url(#colorViews)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="premium-card overflow-hidden bg-[#0F172A] text-white border-none shadow-3xl">
            <CardHeader className="p-12 pb-0">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <h3 className="text-3xl font-black tracking-tighter">Signal Volume</h3>
                  <p className="text-slate-500 font-bold">Inbound anonymous submissions</p>
                </div>
                <div className="h-12 w-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                  <Zap className="h-6 w-6 text-white fill-current" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="h-[440px] p-8 pt-12">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockDailyTrends}>
                  <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#475569', fontWeight: 900 }} dy={15} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#475569', fontWeight: 900 }} dx={-15} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.03)', radius: 16 }}
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '24px', border: 'none', boxShadow: '0 30px 60px rgba(0,0,0,0.3)', padding: '20px' }}
                    itemStyle={{ color: '#0F172A', fontWeight: 900, fontSize: '16px' }}
                    labelStyle={{ color: '#6366F1', fontWeight: 900, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '2px' }}
                  />
                  <Bar dataKey="questions" fill="#6366F1" radius={[12, 12, 0, 0]} barSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Advanced Logic Breakdown */}
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card className="premium-card border-none shadow-3xl bg-white overflow-hidden">
          <div className="grid lg:grid-cols-3">
             <div className="p-12 md:p-16 border-b lg:border-b-0 lg:border-r border-slate-50 flex flex-col justify-center">
                <div className="ios-section-title mb-6">Semantic Core</div>
                <h3 className="text-4xl font-black tracking-tighter mb-8 leading-[0.9]">Neural Content Classification.</h3>
                <p className="text-slate-400 font-bold text-lg leading-relaxed">
                   How our proprietary Gemini engine interprets and structures your inbound signals.
                </p>
             </div>
             <div className="lg:col-span-2 p-12 md:p-20 grid gap-12 sm:grid-cols-2">
                {[
                  { label: 'General Curiosity', count: 45, percentage: 40, color: 'bg-indigo-500' },
                  { label: 'Humor & Fun', count: 28, percentage: 25, color: 'bg-amber-400' },
                  { label: 'Personal Growth', count: 18, percentage: 15, color: 'bg-fuchsia-600' },
                  { label: 'Professional/Work', count: 12, percentage: 10, color: 'bg-emerald-500' },
                ].map((item) => (
                  <div key={item.label} className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-[#0F172A] uppercase tracking-wider text-[12px]">{item.label}</span>
                      <span className="text-[16px] font-black text-primary">{item.percentage}%</span>
                    </div>
                    <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden shadow-inner border border-slate-100">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${item.percentage}%` }}
                        transition={{ duration: 1.5, ease: [0.2, 0.8, 0.2, 1] }}
                        className={cn("h-full rounded-full shadow-lg", item.color)} 
                      />
                    </div>
                    <p className="text-[11px] font-black text-slate-300 uppercase tracking-widest">{item.count} interaction clusters</p>
                  </div>
                ))}
             </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
