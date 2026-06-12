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
import { Mail, Lock, AlertCircle, Zap, ShieldCheck } from 'lucide-react';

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
    <div className="flex items-center justify-center min-h-screen p-8 bg-mesh overflow-hidden relative">
      {/* Decorative Gradient elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
         <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
         <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        className="w-full max-w-[480px] relative z-10"
      >
        <div className="flex flex-col items-center mb-12 text-center">
          <div className="h-20 w-20 bg-gradient-to-br from-primary to-[#818CF8] rounded-[24px] flex items-center justify-center mb-8 shadow-3xl shadow-primary/30 rotate-3">
            <Zap className="text-white h-10 w-10 fill-current" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-[#0F172A]">Welcome back.</h1>
          <p className="text-slate-400 text-lg font-bold mt-2">Sign in to your elite interaction workspace.</p>
        </div>

        <Card className="premium-card overflow-visible">
          <CardHeader className="pb-4">
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 p-5 rounded-[20px] bg-red-50 border border-red-100 flex items-start gap-4 shadow-sm"
              >
                <AlertCircle className="h-6 w-6 text-red-500 shrink-0" />
                <p className="text-[14px] font-black text-red-600 leading-tight">{error}</p>
              </motion.div>
            )}
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-8 px-10">
              <div className="space-y-3">
                <Label htmlFor="email" className="ios-section-title px-0 ml-1 text-[11px]">Identity Access</Label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-14 premium-input"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between ml-1">
                  <Label htmlFor="password" className="ios-section-title px-0 text-[11px]">Secure Key</Label>
                  <Link
                    href="/forgot-password"
                    className="text-[11px] font-black text-primary uppercase tracking-widest hover:underline"
                  >
                    Recover
                  </Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-14 premium-input"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-8 pt-6 px-10 pb-10">
              <Button variant="gradient" className="w-full h-16 rounded-[22px] text-xl font-black shadow-3xl" type="submit" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-4">
                    <div className="h-6 w-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                    Verifying...
                  </span>
                ) : 'Sign In Now'}
              </Button>
              <div className="text-[15px] text-center text-slate-400 font-bold">
                New to the Studio?{' '}
                <Link href="/register" className="text-primary font-black hover:underline">
                  Join the league
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
        
        <div className="mt-12 flex flex-col items-center gap-6">
           <div className="h-10 w-[1px] bg-gradient-to-b from-slate-200 to-transparent" />
           <p className="text-[12px] font-black text-slate-300 uppercase tracking-[0.2em] flex items-center gap-3">
             <ShieldCheck className="h-4 w-4" />
             Encrypted Protocol v3.0
           </p>
        </div>
      </motion.div>
    </div>
  );
}
