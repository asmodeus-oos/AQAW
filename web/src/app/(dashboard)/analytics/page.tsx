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
import { TrendingUp, Users, MessageSquare, Share2, ArrowUpRight, Target } from 'lucide-react';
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
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      <header className="mb-10">
        <h2 className="text-3xl font-black tracking-tight">Analytics</h2>
        <p className="text-secondary-foreground/50 font-medium">Performance and audience insights</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Views', value: analytics?.profile_views || 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
          { label: 'Total Questions', value: analytics?.questions_received || 0, icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-50' },
          { label: 'Engagement', value: `${engagementRate}%`, icon: Target, color: 'text-orange-500', bg: 'bg-orange-50' },
          { label: 'Total Shares', value: '24', icon: Share2, color: 'text-green-500', bg: 'bg-green-50' }
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="ios-card border-none">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={cn("p-2 rounded-xl", item.bg, item.color)}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span className="text-[13px] font-bold text-secondary-foreground/40 uppercase tracking-wider">{item.label}</span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-3xl font-black tracking-tight">{item.value}</span>
                  <div className="flex items-center text-green-500 text-[12px] font-bold pb-1">
                    <ArrowUpRight className="h-3 w-3 mr-0.5" />
                    12%
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="ios-card overflow-hidden">
            <CardHeader className="p-8">
              <CardTitle className="text-xl">Profile Views</CardTitle>
              <CardDescription>Daily activity trend</CardDescription>
            </CardHeader>
            <CardContent className="h-[320px] px-2 pb-6">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockDailyTrends}>
                  <defs>
                    <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#007AFF" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#007AFF" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5EA" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8E8E93', fontWeight: 500 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8E8E93', fontWeight: 500 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}
                  />
                  <Area type="monotone" dataKey="views" stroke="#007AFF" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="ios-card overflow-hidden">
            <CardHeader className="p-8">
              <CardTitle className="text-xl">Questions Received</CardTitle>
              <CardDescription>Weekly volume overview</CardDescription>
            </CardHeader>
            <CardContent className="h-[320px] px-2 pb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockDailyTrends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5EA" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8E8E93', fontWeight: 500 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8E8E93', fontWeight: 500 }} />
                  <Tooltip 
                    cursor={{ fill: '#F2F2F7', radius: 8 }}
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="questions" fill="#1C1C1E" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card className="ios-card">
          <CardHeader className="p-8">
            <CardTitle className="text-xl">Category Breakdown</CardTitle>
            <CardDescription>What people are asking about</CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: 'General', count: 45, percentage: 40, color: 'bg-blue-500' },
                { label: 'Funny', count: 28, percentage: 25, color: 'bg-yellow-500' },
                { label: 'Personal', count: 18, percentage: 15, color: 'bg-purple-500' },
                { label: 'Work', count: 12, percentage: 10, color: 'bg-green-500' },
                { label: 'Others', count: 10, percentage: 10, color: 'bg-gray-400' },
              ].map((item) => (
                <div key={item.label} className="space-y-3 p-4 bg-[#F2F2F7] rounded-[20px] group hover:bg-white hover:shadow-sm transition-all border border-transparent hover:border-[#E5E5EA]">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-[#1C1C1E]">{item.label}</span>
                    <span className="text-[12px] font-bold text-secondary-foreground/40">{item.percentage}%</span>
                  </div>
                  <div className="h-2 w-full bg-white rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: `${item.percentage}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={cn("h-full rounded-full", item.color)} 
                    />
                  </div>
                  <p className="text-[12px] font-medium text-secondary-foreground/40">{item.count} questions</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
