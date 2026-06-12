'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Share2, ExternalLink, MessageSquare, Eye, CheckCircle } from 'lucide-react';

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
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Profile Views</CardTitle>
            <Eye className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.profile_views || 0}</div>
            <p className="text-xs text-secondary">+0% from last week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Questions Received</CardTitle>
            <MessageSquare className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.questions_received || 0}</div>
            <p className="text-xs text-secondary">+0% from last week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Answers Posted</CardTitle>
            <CheckCircle className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.answers_posted || 0}</div>
            <p className="text-xs text-secondary">+0% from last week</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-accent text-white border-none shadow-lg">
        <CardHeader>
          <CardTitle>Share Your Link</CardTitle>
          <CardDescription className="text-accent-foreground/80">
            Copy your unique link and share it on your Instagram bio, Story, or anywhere else.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 p-3 bg-white/10 rounded-input border border-white/20">
            <span className="flex-1 font-mono text-sm truncate">{shareLink}</span>
            <Button
              size="sm"
              variant="secondary"
              className="h-8 gap-2 bg-white text-accent hover:bg-white/90"
              onClick={copyToClipboard}
            >
              {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </CardContent>
        <CardFooter className="flex gap-4">
          <Button variant="secondary" className="bg-white/10 border-white/20 text-white hover:bg-white/20 gap-2">
            <Share2 className="h-4 w-4" />
            Share to Story
          </Button>
          <Button
            variant="ghost"
            className="text-white hover:bg-white/10 gap-2"
            asChild
          >
            <a href={`/ask/${profile?.username}`} target="_blank">
              <ExternalLink className="h-4 w-4" />
              Preview Page
            </a>
          </Button>
        </CardFooter>
      </Card>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Questions</CardTitle>
            <CardDescription>You have 0 unread questions.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
              <div className="p-4 bg-muted rounded-full">
                <MessageSquare className="h-8 w-8 text-secondary" />
              </div>
              <p className="text-secondary">No questions yet. Share your link to get started!</p>
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                Copy My Link
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="h-6 w-6 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold shrink-0">1</div>
              <p className="text-sm">Put your AQA link in your Instagram bio to get more questions.</p>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-6 w-6 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold shrink-0">2</div>
              <p className="text-sm">Share interesting answers to your Story to encourage others to ask.</p>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-6 w-6 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-bold shrink-0">3</div>
              <p className="text-sm">Turn on push notifications to reply as soon as you get a question.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
