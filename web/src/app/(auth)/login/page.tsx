'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Mail, Lock, AlertCircle, Zap } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6 bg-[#F2F2F7]">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        className="w-full max-w-[420px]"
      >
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="h-16 w-16 bg-primary rounded-[20px] flex items-center justify-center mb-6 shadow-2xl shadow-primary/20">
            <Zap className="text-white h-8 w-8 fill-current" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter">Welcome back.</h1>
          <p className="text-[#8E8E93] text-[15px] font-bold mt-2">Sign in to your premium AQA account.</p>
        </div>

        <Card className="ios-card overflow-hidden">
          <CardHeader className="pb-0">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-8 p-4 rounded-2xl bg-destructive/10 border border-destructive/10 flex items-start gap-3"
              >
                <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                <p className="text-sm font-black text-destructive leading-tight">{error}</p>
              </motion.div>
            )}
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-6 px-8">
              <div className="space-y-2">
                <Label htmlFor="email" className="ios-section-title px-0 ml-1">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#8E8E93]" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-12 ios-input"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <Label htmlFor="password" className="ios-section-title px-0">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="text-[12px] font-black text-primary uppercase tracking-widest hover:underline"
                  >
                    Forgot?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#8E8E93]" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-12 ios-input"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-6 pt-4 px-8 pb-8">
              <Button className="w-full h-14 rounded-[20px] text-lg font-black shadow-2xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-95" type="submit" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-3">
                    <div className="h-5 w-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : 'Sign In'}
              </Button>
              <div className="text-[14px] text-center text-[#8E8E93] font-bold">
                New to AQA?{' '}
                <Link href="/register" className="text-primary font-black hover:underline">
                  Join the platform
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
        
        <p className="mt-12 text-center text-[12px] text-[#8E8E93] font-bold px-12 leading-relaxed uppercase tracking-widest">
          Secured by Gemini AI <br /> & End-to-End Encryption
        </p>
      </motion.div>
    </div>
  );
}
