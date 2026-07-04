'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Send } from 'lucide-react';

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
    setError(null);

    const { data: moderationData, error: moderationError } = await supabase.functions.invoke('moderate-question', {
      body: { message }
    });

    if (moderationError) {
      setError('Failed to review question');
      setSending(false);
      return;
    }

    const moderation = moderationData?.data ?? moderationData;
    const isSafe = moderation?.isSafe !== false;

    if (!isSafe) {
      setError(moderation?.reason || 'This question was flagged and cannot be sent.');
      setSending(false);
      return;
    }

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
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <h1 className="text-2xl font-bold">404</h1>
        <p className="text-secondary">{error || 'Profile not found'}</p>
        <Button className="mt-4" asChild>
          <a href="/">Go Home</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
      <Card className="w-full max-w-lg overflow-hidden">
        <div className="h-24 bg-accent" />
        <CardHeader className="relative flex flex-col items-center pt-12">
          <Avatar className="absolute -top-12 h-24 w-24 border-4 border-white shadow-soft">
            <AvatarImage src={profile.avatar_url} />
            <AvatarFallback className="text-2xl font-bold">
              {profile.display_name?.[0] || profile.username?.[0]}
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-2xl">{profile.display_name}</CardTitle>
          <CardDescription>@{profile.username}</CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="flex flex-col items-center space-y-4 py-8 text-center">
              <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <Send className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Question Sent!</h3>
              <p className="text-secondary">Your anonymous question has been delivered.</p>
              <Button onClick={() => setSent(false)} variant="outline">
                Send Another
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Ask me anything anonymously...</label>
                <Textarea
                  placeholder="Type your question here..."
                  className="min-h-[120px] resize-none"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={500}
                  required
                />
                <div className="text-right text-xs text-secondary">
                  {message.length}/500
                </div>
              </div>
              <Button className="w-full" type="submit" disabled={sending}>
                {sending ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="justify-center border-t border-border bg-accent/5 p-4">
          <p className="text-xs text-secondary flex items-center gap-1">
            Protected by AQA OpenRouter AI <Shield className="h-3 w-3" />
          </p>
        </CardFooter>
      </Card>
      <div className="mt-8">
        <p className="text-sm text-secondary">
          Built with <Link href="/" className="font-bold hover:underline">AQA</Link>
        </p>
      </div>
    </div>
  );
}

// Minimal Shield icon and Textarea component since they are used above
function Shield(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    </svg>
  );
}
