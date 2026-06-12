'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, AlertCircle, CheckCircle2, Lock, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const supabase = createClient();

  // Password Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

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

      <Card className="aqa-card">
        <CardHeader className="border-b border-border bg-background/30">
          <div className="flex items-center gap-3">
             <Shield className="h-6 w-6 text-primary" />
             <div>
               <CardTitle>Security</CardTitle>
               <CardDescription>Update your password and secure your account.</CardDescription>
             </div>
          </div>
        </CardHeader>
        <CardContent className="p-6 md:p-10">
          <form onSubmit={handlePasswordChange} className="space-y-8">
            <div className="space-y-6">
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
                    className="pl-12"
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
                    className="pl-12"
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
                    className="pl-12"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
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
                size="lg"
                className="w-full sm:w-auto px-10"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
