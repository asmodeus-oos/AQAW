'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Settings, Camera, AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const supabase = createClient();

  // Form states
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (data) {
        setProfile(data);
        setDisplayName(data.display_name || '');
        setUsername(data.username || '');
        setBio(data.bio || '');
      }
      setLoading(false);
    };

    fetchProfile();
  }, [supabase]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName,
        username: username,
        bio: bio
      })
      .eq('id', profile.id);

    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 aqa-card animate-pulse bg-white/50" />
        <div className="h-96 aqa-card animate-pulse bg-white/50" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-display">Settings</h1>
        <p className="text-body max-w-2xl">
           Manage your identity, security, and workspace preferences.
        </p>
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {message && (
          <motion.div 
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className={`p-4 rounded-xl flex items-start gap-3 border ${
              message.type === 'error' ? 'bg-danger/5 border-danger/20' : 'bg-success/5 border-success/20'
            }`}
          >
            {message.type === 'error' ? (
              <AlertCircle className="h-5 w-5 text-danger shrink-0" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
            )}
            <p className={`text-[14px] font-medium mt-0.5 ${
              message.type === 'error' ? 'text-danger' : 'text-success'
            }`}>{message.text}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-8 md:grid-cols-[240px_1fr]">
        {/* Sidebar Nav */}
        <div className="flex flex-col gap-1">
          <Button variant="secondary" className="justify-start font-medium text-[14px] shadow-none h-9 bg-border/50">
            <User className="mr-3 h-4 w-4" /> Public Profile
          </Button>
          <Button variant="ghost" className="justify-start font-medium text-[14px] h-9">
            <Lock className="mr-3 h-4 w-4" /> Security
          </Button>
        </div>

        {/* Main Forms */}
        <div className="space-y-8">
          <Card>
            <CardHeader className="border-b border-border bg-background/50 rounded-t-[24px]">
              <CardTitle>Public Profile</CardTitle>
              <CardDescription>This is how you will appear to anonymous visitors.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 sm:p-8">
              <form onSubmit={handleSaveProfile} className="space-y-8">
                
                {/* Avatar Section */}
                <div className="flex items-center gap-6">
                  <div className="relative group">
                    <Avatar className="h-20 w-20 border border-border shadow-sm">
                      <AvatarImage src={profile?.avatar_url} className="object-cover" />
                      <AvatarFallback className="text-xl font-bold bg-background text-textSecondary">
                        {displayName?.[0] || username?.[0] || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm">
                      <Camera className="text-white h-6 w-6" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-h3">Profile Picture</h3>
                    <p className="text-caption">JPG, GIF or PNG. Max size of 2MB.</p>
                  </div>
                </div>

                <div className="space-y-6 pt-2">
                  <div className="space-y-2">
                    <Label htmlFor="displayName" className="text-label">Display Name</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-label">Username</Label>
                    <Input
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="username"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio" className="text-label">Biography</Label>
                    <Textarea
                      id="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell the world a little bit about yourself..."
                      className="min-h-[120px]"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button 
                    type="submit" 
                    disabled={saving}
                    className="w-full sm:w-auto"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
