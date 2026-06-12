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
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="h-48 bg-white/50 rounded-[40px] animate-pulse border border-white" />
        <div className="h-96 bg-white/50 rounded-[40px] animate-pulse border border-white" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24">
      {/* Header */}
      <header className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
           <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center shadow-lg">
              <Settings className="text-primary h-5 w-5" />
           </div>
           <span className="text-[13px] font-black uppercase tracking-[0.3em] text-primary">Configuration</span>
        </div>
        <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-[#0F172A]">Settings & Profile.</h2>
        <p className="text-slate-400 font-bold text-xl md:text-2xl max-w-2xl leading-relaxed">
           Manage your identity, security, and workspace preferences.
        </p>
      </header>

      {/* Notifications */}
      <AnimatePresence>
        {message && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-[20px] flex items-start gap-4 shadow-sm border ${
              message.type === 'error' ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'
            }`}
          >
            {message.type === 'error' ? (
              <AlertCircle className="h-6 w-6 text-red-500 shrink-0" />
            ) : (
              <CheckCircle2 className="h-6 w-6 text-green-500 shrink-0" />
            )}
            <p className={`text-[15px] font-black leading-tight mt-0.5 ${
              message.type === 'error' ? 'text-red-600' : 'text-green-600'
            }`}>{message.text}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-10 lg:grid-cols-3">
        {/* Sidebar Nav (Visual Only for now) */}
        <div className="hidden lg:flex flex-col gap-2">
          <Button variant="ghost" className="justify-start px-6 py-8 rounded-[24px] bg-white shadow-premium text-primary font-black text-lg">
            <User className="mr-4 h-6 w-6" /> Public Profile
          </Button>
          <Button variant="ghost" className="justify-start px-6 py-8 rounded-[24px] text-slate-400 font-black text-lg hover:bg-white hover:shadow-premium hover:text-[#0F172A]">
            <Lock className="mr-4 h-6 w-6" /> Security
          </Button>
        </div>

        {/* Main Forms */}
        <div className="lg:col-span-2 space-y-10">
          <Card className="premium-card overflow-hidden">
            <CardHeader className="p-10 border-b border-slate-50 bg-slate-50/50">
              <CardTitle className="text-2xl font-black">Public Identity</CardTitle>
              <CardDescription className="text-[15px] font-bold">This is how you will appear to anonymous visitors.</CardDescription>
            </CardHeader>
            <CardContent className="p-10">
              <form onSubmit={handleSaveProfile} className="space-y-8">
                
                {/* Avatar Section */}
                <div className="flex items-center gap-8">
                  <div className="relative group">
                    <Avatar className="h-28 w-28 border-4 border-white shadow-xl">
                      <AvatarImage src={profile?.avatar_url} className="object-cover" />
                      <AvatarFallback className="text-3xl font-black bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
                        {displayName?.[0] || username?.[0] || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm border-4 border-white">
                      <Camera className="text-white h-8 w-8" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-black text-lg text-[#0F172A]">Profile Picture</h3>
                    <p className="text-[13px] font-bold text-slate-400">JPG, GIF or PNG. Max size of 2MB.</p>
                  </div>
                </div>

                <div className="space-y-6 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="displayName" className="text-[12px] font-black uppercase tracking-wider text-slate-400">Display Name</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-[12px] font-black uppercase tracking-wider text-slate-400">Unique Username</Label>
                    <Input
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="username"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio" className="text-[12px] font-black uppercase tracking-wider text-slate-400">Biography</Label>
                    <Textarea
                      id="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell the world a little bit about yourself..."
                      className="min-h-[140px]"
                    />
                  </div>
                </div>

                <div className="pt-6">
                  <Button 
                    type="submit" 
                    disabled={saving}
                    className="h-16 px-10 rounded-[24px] text-lg font-black shadow-xl"
                  >
                    {saving ? 'Saving Changes...' : 'Save Profile Details'}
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
