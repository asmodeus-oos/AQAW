'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { ArrowUpRight, TrendingUp, Users, MessageSquare, Eye, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const COLORS = ['#007AFF', '#5AC8FA', '#5856D6', '#FF9500', '#34C759'];

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    const fetchAnalytics = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, analyticsRes, questionsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('analytics').select('*').eq('user_id', user.id).single(),
        supabase.from('questions').select('created_at').eq('receiver_id', user.id).order('created_at', { ascending: true })
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (analyticsRes.data) setAnalytics(analyticsRes.data);
      if (questionsRes.data) setQuestions(questionsRes.data);

      setLoading(false);
    };

    fetchAnalytics();
  }, [supabase]);

  // Transform questions data into a timeline for the chart
  const timelineData = () => {
    const countsByDate: Record<string, number> = {};
    const today = new Date();
    
    // Initialize last 7 days with 0
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      countsByDate[dateStr] = 0;
    }

    if (questions && questions.length > 0) {
      questions.forEach(q => {
        const date = new Date(q.created_at);
        const timeDiff = today.getTime() - date.getTime();
        const daysDiff = timeDiff / (1000 * 3600 * 24);
        
        if (daysDiff <= 7) {
          const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          if (countsByDate[dateStr] !== undefined) {
            countsByDate[dateStr] += 1;
          }
        }
      });
    }

    return Object.keys(countsByDate).map(date => ({
      name: date,
      Questions: countsByDate[date]
    }));
  };

  const categoryData = () => {
    if (!analytics?.category_breakdown || Object.keys(analytics.category_breakdown).length === 0) {
      return [
        { name: 'General', value: 10 },
        { name: 'Feedback', value: 5 },
        { name: 'Questions', value: 3 }
      ];
    }
    return Object.entries(analytics.category_breakdown).map(([name, value]) => ({
      name,
      value: value as number
    })).sort((a, b) => b.value - a.value).slice(0, 5);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-textSecondary" />
      </div>
    );
  }

  const chartData = timelineData();
  const pieData = categoryData();

  return (
    <div className="space-y-10 pb-20 max-w-6xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-display">Analytics</h1>
        <p className="text-body max-w-2xl">
           Track your engagement, audience growth, and insights in real-time.
        </p>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="aqa-card h-full">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2 font-bold uppercase tracking-wider text-[11px]">
                <Eye className="h-4 w-4 text-primary" /> Profile Views
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black">{analytics?.profile_views || 0}</div>
              <p className="text-[13px] font-medium text-success flex items-center gap-1 mt-2">
                <TrendingUp className="h-3.5 w-3.5" /> +12% this week
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="aqa-card h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
               <MessageSquare className="h-24 w-24" />
            </div>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2 font-bold uppercase tracking-wider text-[11px]">
                <MessageSquare className="h-4 w-4 text-secondary" /> Questions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black">{analytics?.questions_received || questions.length || 0}</div>
              <p className="text-[13px] font-medium text-success flex items-center gap-1 mt-2">
                <TrendingUp className="h-3.5 w-3.5" /> Steady growth
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="aqa-card h-full">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2 font-bold uppercase tracking-wider text-[11px]">
                <ArrowUpRight className="h-4 w-4 text-accent" /> Replies Sent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black">{analytics?.answers_posted || 0}</div>
              <p className="text-[13px] font-medium text-textSecondary mt-2">
                Across all platforms
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="aqa-card bg-gradient-to-br from-primary to-secondary text-white h-full border-none">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-2 font-bold uppercase tracking-wider text-[11px] text-white/80">
                <Sparkles className="h-4 w-4" /> Engagement Rate
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black">{analytics?.engagement_rate || '0.0'}%</div>
              <p className="text-[13px] font-medium text-white/80 mt-2">
                Highly active audience
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="lg:col-span-2">
          <Card className="aqa-card h-full">
            <CardHeader>
              <CardTitle>Activity Overview</CardTitle>
              <CardDescription>Questions received over the last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full mt-4">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorQuestions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: 'var(--tw-shadow-float)', backgroundColor: 'var(--surface-primary)', color: 'var(--text-primary)' }}
                        cursor={{ stroke: 'var(--border)', strokeWidth: 1, strokeDasharray: '4 4' }}
                      />
                      <Area type="monotone" dataKey="Questions" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorQuestions)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center text-textSecondary">
                    <AlertCircle className="h-8 w-8 mb-2 opacity-50" />
                    <p>Not enough data yet.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card className="aqa-card h-full">
            <CardHeader>
              <CardTitle>Top Categories</CardTitle>
              <CardDescription>What people are asking you</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full mt-4">
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: 'var(--tw-shadow-soft)', backgroundColor: 'var(--surface-primary)' }}
                        itemStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center text-textSecondary">
                    <PieChart className="h-8 w-8 mb-2 opacity-20" />
                    <p className="text-[13px]">Share your link to get insights.</p>
                  </div>
                )}
              </div>
              {pieData.length > 0 && (
                <div className="mt-4 space-y-2">
                  {pieData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="text-[14px] font-medium capitalize">{item.name}</span>
                      </div>
                      <span className="text-[14px] font-bold">{item.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
