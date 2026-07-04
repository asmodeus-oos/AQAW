'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, AlertCircle, CheckCircle2, Lock, Mail, Bell, Eye, Save, Trash2, Smartphone, Globe, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from 'next-themes';

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [profile, setProfile] = useState<any>(null);
  
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const supabase = createClient();

  // Password Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Settings States
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    digest: false
  });
  const [privacy, setPrivacy] = useState({
    show_anonymous_asker: true,
    auto_approve_questions: false,
    public_profile: true
  });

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
        if (data.notification_settings) {
          setNotifications(prev => ({ ...prev, ...data.notification_settings }));
        }
        if (data.privacy_settings) {
          setPrivacy(prev => ({ ...prev, ...data.privacy_settings }));
        }
      }
      setProfileLoading(false);
    };

    fetchProfile();
  }, [supabase]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      setLoading(false);
      return;
    }

    if (newPassword.length < 8) {
      setMessage({ type: 'error', text: 'New password must be at least 8 characters long.' });
      setLoading(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !user.email) {
      setMessage({ type: 'error', text: 'You must be logged in to change your password.' });
      setLoading(false);
      return;
    }

    // Verify current password by attempting to sign in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (signInError) {
      setMessage({ type: 'error', text: 'Incorrect current password.' });
      setLoading(false);
      return;
    }

    // Update to new password
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (updateError) {
      setMessage({ type: 'error', text: updateError.message });
    } else {
      setMessage({ type: 'success', text: 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    setLoading(true);
    setMessage(null);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user || !user.email) {
      setMessage({ type: 'error', text: 'User email not found.' });
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Password reset link sent to your email.' });
    }
    setLoading(false);
  };

  const saveSettings = async () => {
    setLoading(true);
    setMessage(null);
    
    const { error } = await supabase
      .from('profiles')
      .update({
        notification_settings: notifications,
        privacy_settings: privacy
      })
      .eq('id', profile.id);

    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Settings saved successfully.' });
    }
    setLoading(false);
  };

  if (profileLoading) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-display">Settings</h1>
        <p className="text-body max-w-2xl">
           Manage your security, authentication, and application preferences.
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Column - Navigation/Tabs conceptually */}
        <div className="space-y-2 sticky top-24">
          <button onClick={() => document.getElementById('security')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="w-full text-left p-4 hover:bg-surface-secondary/50 rounded-[16px] font-semibold text-textSecondary hover:text-textPrimary cursor-pointer flex items-center gap-3 transition-colors">
            <Shield className="h-5 w-5" /> Security
          </button>
          <button onClick={() => document.getElementById('notifications')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="w-full text-left p-4 hover:bg-surface-secondary/50 rounded-[16px] font-semibold text-textSecondary hover:text-textPrimary cursor-pointer flex items-center gap-3 transition-colors">
            <Bell className="h-5 w-5" /> Notifications
          </button>
          <button onClick={() => document.getElementById('appearance')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="w-full text-left p-4 hover:bg-surface-secondary/50 rounded-[16px] font-semibold text-textSecondary hover:text-textPrimary cursor-pointer flex items-center gap-3 transition-colors">
            <Moon className="h-5 w-5" /> Appearance
          </button>
          <button onClick={() => document.getElementById('privacy')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="w-full text-left p-4 hover:bg-surface-secondary/50 rounded-[16px] font-semibold text-textSecondary hover:text-textPrimary cursor-pointer flex items-center gap-3 transition-colors">
            <Eye className="h-5 w-5" /> Privacy
          </button>
        </div>

        {/* Right Column - Content */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Security Card */}
          <Card id="security" className="aqa-card scroll-mt-24">
            <CardHeader className="border-b border-border bg-background/30">
              <div className="flex items-center gap-3">
                <Shield className="h-6 w-6 text-primary" />
                <div>
                  <CardTitle>Security</CardTitle>
                  <CardDescription>Update your password and secure your account.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <form onSubmit={handlePasswordChange} className="space-y-6">
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword" className="text-label">Current Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-textSecondary" />
                      <Input
                        id="currentPassword"
                        type="password"
                        placeholder="Enter current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        className="pl-12 bg-surface-secondary"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="newPassword" className="text-label">New Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-textSecondary" />
                      <Input
                        id="newPassword"
                        type="password"
                        placeholder="Minimum 8 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        className="pl-12 bg-surface-secondary"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-label">Confirm New Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-textSecondary" />
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="Repeat new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="pl-12 bg-surface-secondary"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <button 
                    type="button" 
                    onClick={handleForgotPassword}
                    className="text-[14px] font-semibold text-textSecondary hover:text-primary transition-colors flex items-center gap-2"
                  >
                    <Mail className="h-4 w-4" /> I forgot my password
                  </button>
                  
                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="w-full sm:w-auto rounded-full px-8 shadow-ios"
                  >
                    {loading ? 'Updating...' : 'Update Password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Notifications Card */}
          <Card id="notifications" className="aqa-card scroll-mt-24">
            <CardHeader className="border-b border-border bg-background/30">
              <div className="flex items-center gap-3">
                <Bell className="h-6 w-6 text-primary" />
                <div>
                  <CardTitle>Notifications</CardTitle>
                  <CardDescription>Control how you receive updates and alerts.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-textPrimary">Email Notifications</p>
                  <p className="text-sm text-textSecondary">Receive daily summaries and important alerts</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={notifications.email} onChange={(e) => setNotifications({...notifications, email: e.target.checked})} className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-textPrimary">Push Notifications</p>
                  <p className="text-sm text-textSecondary">Real-time alerts when you receive a message</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={notifications.push} onChange={(e) => setNotifications({...notifications, push: e.target.checked})} className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-textPrimary">Weekly Digest</p>
                  <p className="text-sm text-textSecondary">Get a summary of your analytics every week</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={notifications.digest} onChange={(e) => setNotifications({...notifications, digest: e.target.checked})} className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Appearance Card */}
          {mounted && (
            <Card id="appearance" className="aqa-card scroll-mt-24">
              <CardHeader className="border-b border-border bg-background/30">
                <div className="flex items-center gap-3">
                  <Moon className="h-6 w-6 text-primary" />
                  <div>
                    <CardTitle>Appearance</CardTitle>
                    <CardDescription>Customize how AQA looks on your device.</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h4 className="font-bold text-textPrimary">Dark Mode</h4>
                    <p className="text-sm text-textSecondary">Toggle dark theme</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={theme === 'dark'} 
                      onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')} 
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-success"></div>
                  </label>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Privacy Card */}
          <Card id="privacy" className="aqa-card scroll-mt-24">
            <CardHeader className="border-b border-border bg-background/30">
              <div className="flex items-center gap-3">
                <Eye className="h-6 w-6 text-primary" />
                <div>
                  <CardTitle>Privacy & Visibility</CardTitle>
                  <CardDescription>Manage who can see your profile and ask questions.</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-textPrimary">Public Profile</p>
                  <p className="text-sm text-textSecondary">Allow anyone with your link to view your profile</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={privacy.public_profile} onChange={(e) => setPrivacy({...privacy, public_profile: e.target.checked})} className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-textPrimary">Auto-Approve Questions</p>
                  <p className="text-sm text-textSecondary">Automatically show questions on your public feed</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={privacy.auto_approve_questions} onChange={(e) => setPrivacy({...privacy, auto_approve_questions: e.target.checked})} className="sr-only peer" />
                  <div className="w-11 h-6 bg-surface-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-surface after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4 pt-4">
             <Button variant="outline" className="rounded-full shadow-sm">Discard Changes</Button>
             <Button onClick={saveSettings} disabled={loading} className="rounded-full px-8 shadow-ios">
               <Save className="h-4 w-4 mr-2" /> {loading ? 'Saving...' : 'Save Settings'}
             </Button>
          </div>

          <div className="pt-10">
            <h3 className="text-danger font-bold mb-4">Danger Zone</h3>
            <div className="p-6 rounded-2xl border border-danger/20 bg-danger/5 flex items-center justify-between">
              <div>
                <p className="font-bold text-textPrimary">Delete Account</p>
                <p className="text-sm text-textSecondary">Permanently remove your account and all data</p>
              </div>
              <Button variant="danger" className="rounded-full shadow-sm bg-danger hover:bg-danger/90">
                <Trash2 className="h-4 w-4 mr-2" /> Delete Account
              </Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
