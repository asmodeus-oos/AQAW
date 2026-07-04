'use client';

import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, AlertCircle, CheckCircle2, Upload, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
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
  const [coverUrl, setCoverUrl] = useState('');
  const [socialLinks, setSocialLinks] = useState<{ id: string, platform: string, url: string }[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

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
        setCoverUrl(data.theme_preferences?.cover_url || '');
        
        if (data.social_links) {
          if (Array.isArray(data.social_links)) {
            setSocialLinks(data.social_links);
          } else {
            const arr = Object.entries(data.social_links)
              .filter(([_, v]) => v)
              .map(([k, v]) => ({ id: Math.random().toString(), platform: k, url: v as string }));
            setSocialLinks(arr);
          }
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
        social_links: socialLinks,
        theme_preferences: { ...(profile?.theme_preferences || {}), cover_url: coverUrl }
      })
      .eq('id', profile.id);

    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
      setProfile({ ...profile, display_name: displayName, username, bio, avatar_url: avatarUrl, theme_preferences: { ...(profile?.theme_preferences || {}), cover_url: coverUrl } });
    }
    setSaving(false);
  };

  const uploadImage = async (event: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    try {
      setSaving(true);
      setMessage(null);

      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}-${type}-${Math.random()}.${fileExt}`;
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

      if (type === 'avatar') {
        setAvatarUrl(publicUrl);
      } else {
        setCoverUrl(publicUrl);
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const addSocialLink = () => {
    setSocialLinks([...socialLinks, { id: Math.random().toString(), platform: '', url: '' }]);
  };

  const updateSocialLink = (id: string, field: 'platform' | 'url', value: string) => {
    setSocialLinks(socialLinks.map(link => link.id === id ? { ...link, [field]: value } : link));
  };

  const removeSocialLink = (id: string) => {
    setSocialLinks(socialLinks.filter(link => link.id !== id));
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-20 pt-8">
        <div className="h-48 aqa-card animate-pulse bg-white/50 rounded-3xl" />
        <div className="h-[400px] aqa-card animate-pulse bg-white/50 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-display">Profile</h1>
        <p className="text-body max-w-2xl">
           Manage your public identity and social presence.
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

      <form onSubmit={handleSaveProfile} className="space-y-8">
        
        {/* Apple HIG Style Cover & Avatar Card */}
        <Card className="aqa-card overflow-visible border-none bg-surface/50">
          <div className="relative rounded-t-3xl overflow-hidden h-48 sm:h-56 bg-surface-secondary group border border-border/50">
            {coverUrl ? (
              <img src={coverUrl} alt="Cover" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-surface-secondary to-primary/10 flex items-center justify-center">
                 <ImageIcon className="h-10 w-10 text-textSecondary/50" />
              </div>
            )}
            
            <div 
              className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm"
              onClick={() => coverInputRef.current?.click()}
            >
              <div className="flex items-center gap-2 bg-white/20 text-white px-4 py-2 rounded-full backdrop-blur-md font-semibold text-sm">
                <Camera className="h-4 w-4" /> Change Cover
              </div>
            </div>
          </div>

          <div className="relative flex justify-center -mt-16 sm:-mt-20 z-10 px-6">
            <div className="relative group rounded-full">
              <Avatar className="h-32 w-32 sm:h-40 sm:w-40 border-4 border-background shadow-lg bg-surface">
                <AvatarImage src={avatarUrl} className="object-cover" />
                <AvatarFallback className="text-4xl font-bold bg-surface-secondary text-textSecondary">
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
          </div>

          <CardContent className="pt-6 pb-8 px-6 sm:px-10 text-center space-y-6">
            <input 
              type="file" accept="image/*" className="hidden" 
              ref={fileInputRef} onChange={(e) => uploadImage(e, 'avatar')} disabled={saving}
            />
            <input 
              type="file" accept="image/*" className="hidden" 
              ref={coverInputRef} onChange={(e) => uploadImage(e, 'cover')} disabled={saving}
            />

            <div className="space-y-4 text-left max-w-xl mx-auto mt-4">
              <div className="grid gap-2">
                <Label htmlFor="displayName" className="text-label text-center">Display Name</Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="text-center font-bold text-lg h-12"
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="username" className="text-label text-center">Username</Label>
                <div className="flex items-center gap-2 max-w-sm mx-auto">
                  <span className="text-textSecondary font-medium text-sm">aqa.app/ask/</span>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="grid gap-2 pt-2">
                <Label htmlFor="bio" className="text-label text-center">Biography</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell the world a little bit about yourself..."
                  className="min-h-[100px] text-center resize-none"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Social Links Card */}
        <Card className="aqa-card">
          <CardContent className="p-6 sm:p-10 space-y-6">
            <div>
              <h3 className="text-xl font-bold text-textPrimary mb-1">Social Links</h3>
              <p className="text-sm text-textSecondary">Add your social media profiles and custom links.</p>
            </div>
            
            <div className="space-y-4">
              <AnimatePresence>
                {socialLinks.map((link) => (
                  <motion.div 
                    key={link.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3"
                  >
                    <div className="grid grid-cols-12 gap-3 flex-1">
                      <div className="col-span-12 sm:col-span-4">
                        <Input
                          value={link.platform}
                          onChange={(e) => updateSocialLink(link.id, 'platform', e.target.value)}
                          placeholder="Platform (e.g. Instagram)"
                        />
                      </div>
                      <div className="col-span-12 sm:col-span-8">
                        <Input
                          value={link.url}
                          onChange={(e) => updateSocialLink(link.id, 'url', e.target.value)}
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => removeSocialLink(link.id)}
                      className="text-textSecondary hover:text-danger shrink-0"
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </motion.div>
                ))}
              </AnimatePresence>

              <Button 
                type="button" 
                variant="secondary" 
                onClick={addSocialLink}
                className="w-full mt-2 border-dashed border-2 bg-background hover:bg-surface-secondary"
              >
                <Plus className="h-4 w-4 mr-2" /> Add Link
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="pt-2 pb-10 flex justify-end">
          <Button 
            type="submit" 
            disabled={saving}
            size="lg"
            className="w-full sm:w-auto px-12 rounded-full font-bold shadow-md shadow-primary/20"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        </div>
      </form>
    </div>
  );
}
