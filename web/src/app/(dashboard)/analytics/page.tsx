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
import { TrendingUp, Users, MessageSquare, Share2, ArrowUpRight, Target, Globe, Zap } from 'lucide-react';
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
    <div className="space-y-12 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black tracking-tighter">Insights</h2>
          <p className="text-[#8E8E93] font-bold mt-2 text-lg">Understanding your audience interaction</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-full shadow-sm border border-[#E5E5EA]">
           <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
           <span className="text-[12px] font-black uppercase tracking-widest text-[#111111]">Real-time Tracking</span>
        </div>
      </header>

      {/* High-Contrast Metric Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Reach', value: analytics?.profile_views || 0, icon: Globe, color: 'text-blue-500', bg: 'bg-blue-50', trend: '+12%' },
          { label: 'Engagements', value: analytics?.questions_received || 0, icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-50', trend: '+8%' },
          { label: 'Convert Rate', value: `${engagementRate}%`, icon: Target, color: 'text-orange-500', bg: 'bg-orange-50', trend: '+5%' },
          { label: 'Social Shares', value: '24', icon: Share2, color: 'text-green-500', bg: 'bg-green-50', trend: '+15%' }
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="ios-card border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className={cn("h-12 w-12 rounded-[16px] flex items-center justify-center shadow-sm border border-white", item.bg, item.color)}>
                    <item.icon className="h-6 w-6" />
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-[#8E8E93] uppercase tracking-[0.2em] mb-1">Growth</p>
                    <div className="flex items-center text-green-500 text-[13px] font-black">
                      <ArrowUpRight className="h-3 w-3 mr-0.5" />
                      {item.trend}
                    </div>
                  </div>
                </div>
                <div>
                  <span className="text-4xl font-black tracking-tighter block mb-1">{item.value}</span>
                  <span className="text-[13px] font-bold text-[#8E8E93] uppercase tracking-wider">{item.label}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Charts Region */}
      <div className="grid gap-10 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="ios-card overflow-hidden">
            <CardHeader className="p-10">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-8 w-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-white" />
                </div>
                <CardTitle className="text-2xl font-black tracking-tight">Traffic Velocity</CardTitle>
              </div>
              <CardDescription className="text-[16px] font-bold">Daily profile impressions over 7 days</CardDescription>
            </CardHeader>
            <CardContent className="h-[360px] px-4 pb-8">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockDailyTrends}>
                  <defs>
                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#007AFF" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#007AFF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F2F2F7" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#AEAEB2', fontWeight: 700 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#AEAEB2', fontWeight: 700 }} dx={-10} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111111', borderRadius: '16px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', color: '#fff' }}
                    itemStyle={{ color: '#fff', fontWeight: 800 }}
                  />
                  <Area type="monotone" dataKey="views" stroke="#007AFF" strokeWidth={4} fillOpacity={1} fill="url(#colorViews)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="ios-card overflow-hidden">
            <CardHeader className="p-10">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-8 w-8 bg-black rounded-lg flex items-center justify-center">
                  <Zap className="h-4 w-4 text-white fill-current" />
                </div>
                <CardTitle className="text-2xl font-black tracking-tight">Question Volume</CardTitle>
              </div>
              <CardDescription className="text-[16px] font-bold">Total anonymous submissions per day</CardDescription>
            </CardHeader>
            <CardContent className="h-[360px] px-4 pb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockDailyTrends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F2F2F7" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#AEAEB2', fontWeight: 700 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#AEAEB2', fontWeight: 700 }} dx={-10} />
                  <Tooltip 
                    cursor={{ fill: '#F2F2F7', radius: 12 }}
                    contentStyle={{ backgroundColor: '#111111', borderRadius: '16px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', color: '#fff' }}
                  />
                  <Bar dataKey="questions" fill="#111111" radius={[10, 10, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Deep Dive Breakdown */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card className="ios-card border-none shadow-2xl">
          <CardHeader className="p-10 border-b border-[#F2F2F7]">
            <CardTitle className="text-2xl font-black tracking-tighter">Content Classification</CardTitle>
            <CardDescription className="text-lg font-bold">How Gemini AI categorizes your inbox</CardDescription>
          </CardHeader>
          <CardContent className="p-10">
            <div className="grid gap-10 md:grid-cols-2">
              <div className="space-y-8">
                {[
                  { label: 'General Curiosity', count: 45, percentage: 40, color: 'bg-blue-500' },
                  { label: 'Humor & Fun', count: 28, percentage: 25, color: 'bg-yellow-400' },
                  { label: 'Personal Growth', count: 18, percentage: 15, color: 'bg-purple-600' },
                ].map((item) => (
                  <div key={item.label} className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-black text-[#111111] uppercase tracking-wide">{item.label}</span>
                      <span className="text-[13px] font-black text-primary">{item.percentage}%</span>
                    </div>
                    <div className="h-3 w-full bg-[#F2F2F7] rounded-full overflow-hidden shadow-inner">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${item.percentage}%` }}
                        transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
                        className={cn("h-full rounded-full shadow-sm", item.color)} 
                      />
                    </div>
                    <p className="text-[11px] font-bold text-[#8E8E93] uppercase tracking-widest">{item.count} total messages</p>
                  </div>
                ))}
              </div>
              <div className="space-y-8">
                {[
                  { label: 'Professional/Work', count: 12, percentage: 10, color: 'bg-green-500' },
                  { label: 'Miscellaneous', count: 10, percentage: 10, color: 'bg-gray-400' },
                  { label: 'Spam (Blocked)', count: 150, percentage: 100, color: 'bg-destructive' },
                ].map((item) => (
                  <div key={item.label} className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-black text-[#111111] uppercase tracking-wide">{item.label}</span>
                      <span className={cn("text-[13px] font-black", item.label.includes('Spam') ? 'text-destructive' : 'text-primary')}>{item.percentage}%</span>
                    </div>
                    <div className="h-3 w-full bg-[#F2F2F7] rounded-full overflow-hidden shadow-inner">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${item.percentage}%` }}
                        transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
                        className={cn("h-full rounded-full shadow-sm", item.color)} 
                      />
                    </div>
                    <p className="text-[11px] font-bold text-[#8E8E93] uppercase tracking-widest">{item.count} total messages</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
