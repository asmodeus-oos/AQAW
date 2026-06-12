'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  const supabase = createClient();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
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
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
      <Link href="/login" className="mb-8 flex items-center gap-2 text-[14px] font-semibold text-textSecondary hover:text-textPrimary transition-colors outline-none rounded-lg focus-visible:ring-2 focus-visible:ring-info">
        <ArrowLeft className="h-4 w-4" /> Back to Login
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-[400px]"
      >
        <div className="text-center mb-8">
          <h1 className="text-h1 mb-2">Reset Password</h1>
          <p className="text-body">Enter your email to receive a recovery link.</p>
        </div>

        <Card className="aqa-card">
          <CardHeader className="pb-0">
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
                  <p className={`text-[14px] font-medium leading-tight mt-0.5 ${
                    message.type === 'error' ? 'text-danger' : 'text-success'
                  }`}>{message.text}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </CardHeader>
          <form onSubmit={handleResetPassword}>
            <CardContent className="space-y-6 pt-2">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-label">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-textSecondary" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-12"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4 pt-2">
              <Button className="w-full" size="lg" type="submit" disabled={loading}>
                {loading ? 'Sending link...' : 'Send Recovery Link'}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
