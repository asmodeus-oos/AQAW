'use client';

import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, AlertCircle, CheckCircle2, UserCircle, Link as LinkIcon, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const supabase = createClient();

  // Form states
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [socialLinks, setSocialLinks] = useState({ instagram: '', twitter: '', tiktok: '', website: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        setAvatarUrl(data.avatar_url || '');
        if (data.social_links) {
          setSocialLinks(prev => ({ ...prev, ...data.social_links }));
        }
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
        bio: bio,
        avatar_url: avatarUrl,
        social_links: socialLinks
      })
      .eq('id', profile.id);

    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
      setProfile({ ...profile, display_name: displayName, username, bio, avatar_url: avatarUrl });
    }
    setSaving(false);
  };

  const uploadAvatar = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setSaving(true);
      setMessage(null);

      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
      setMessage({ type: 'success', text: 'Avatar uploaded successfully! Click save to update your profile.' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-48 aqa-card animate-pulse bg-white/50" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-display">Profile</h1>
        <p className="text-body max-w-2xl">
           Manage your public identity and how anonymous visitors see you.
        </p>
      </div>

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

      <Card className="aqa-card">
        <CardHeader className="border-b border-border bg-background/30">
          <div className="flex items-center gap-3">
             <UserCircle className="h-6 w-6 text-primary" />
             <div>
               <CardTitle>Public Profile</CardTitle>
               <CardDescription>Update your photo and personal details.</CardDescription>
             </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 md:p-10">
          <form onSubmit={handleSaveProfile} className="space-y-10">
            
            {/* Avatar Selection */}
            <div className="flex flex-col md:flex-row md:items-center gap-8 border-b border-border pb-8">
              <div className="relative group shrink-0">
                <Avatar className="h-28 w-28 border-2 border-border shadow-sm">
                  <AvatarImage src={avatarUrl} className="object-cover" />
                  <AvatarFallback className="text-3xl font-bold bg-background text-textSecondary">
                    {displayName?.[0] || username?.[0] || '?'}
                  </AvatarFallback>
                </Avatar>
                <div 
                  className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="text-white h-8 w-8" />
                </div>
              </div>
              
              <div className="space-y-4 flex-1 w-full">
                <div className="space-y-2">
                  <Label htmlFor="avatarUrl" className="text-label">Avatar Image</Label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-textSecondary" />
                      <Input
                        id="avatarUrl"
                        value={avatarUrl}
                        onChange={(e) => setAvatarUrl(e.target.value)}
                        placeholder="https://example.com/my-avatar.jpg"
                        className="pl-10"
                      />
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <span className="text-caption font-bold text-textSecondary">OR</span>
                      <Button 
                        type="button" 
                        variant="secondary" 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full sm:w-auto"
                      >
                        <Upload className="h-4 w-4 mr-2" /> Upload
                      </Button>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        ref={fileInputRef}
                        onChange={uploadAvatar}
                        disabled={saving}
                      />
                    </div>
                  </div>
                </div>
                <p className="text-caption">JPG, GIF or PNG. Max size of 2MB.</p>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-6">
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
                <div className="flex items-center gap-3">
                  <span className="text-textSecondary font-medium px-4 py-2 bg-background border border-border rounded-[12px] h-[52px] flex items-center">
                    aqa.app/ask/
                  </span>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio" className="text-label">Biography</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell the world a little bit about yourself..."
                  className="min-h-[140px]"
                />
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-6 pt-6 border-t border-border">
              <div>
                <h3 className="text-lg font-bold text-textPrimary mb-1">Social Links</h3>
                <p className="text-sm text-textSecondary mb-4">Connect your profiles so visitors can find you elsewhere.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="instagram" className="text-label">Instagram</Label>
                  <Input
                    id="instagram"
                    value={socialLinks.instagram}
                    onChange={(e) => setSocialLinks({...socialLinks, instagram: e.target.value})}
                    placeholder="instagram.com/username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twitter" className="text-label">Twitter / X</Label>
                  <Input
                    id="twitter"
                    value={socialLinks.twitter}
                    onChange={(e) => setSocialLinks({...socialLinks, twitter: e.target.value})}
                    placeholder="x.com/username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tiktok" className="text-label">TikTok</Label>
                  <Input
                    id="tiktok"
                    value={socialLinks.tiktok}
                    onChange={(e) => setSocialLinks({...socialLinks, tiktok: e.target.value})}
                    placeholder="tiktok.com/@username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website" className="text-label">Website</Label>
                  <Input
                    id="website"
                    value={socialLinks.website}
                    onChange={(e) => setSocialLinks({...socialLinks, website: e.target.value})}
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button 
                type="submit" 
                disabled={saving}
                size="lg"
                className="w-full sm:w-auto px-10"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
