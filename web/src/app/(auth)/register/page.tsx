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
import { User, AtSign, Mail, Lock, AlertCircle, Zap, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username.toLowerCase(),
          display_name: displayName,
        },
      },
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
      {/* Immersive Background */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
         <div className="absolute top-[10%] right-[5%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[100px] animate-pulse" />
         <div className="absolute bottom-[10%] left-[5%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        className="w-full max-w-[540px] relative z-10"
      >
        <div className="flex flex-col items-center mb-12 text-center">
          <div className="h-20 w-20 bg-gradient-to-br from-primary to-[#818CF8] rounded-[24px] flex items-center justify-center mb-8 shadow-3xl shadow-primary/30 -rotate-3">
            <Sparkles className="text-white h-10 w-10 fill-current" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-[#0F172A]">Join the Studio.</h1>
          <p className="text-slate-400 text-lg font-bold mt-2">Start your premium Q&A journey today.</p>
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
          <form onSubmit={handleRegister}>
            <CardContent className="space-y-6 px-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <Label htmlFor="displayName" className="ios-section-title px-0 ml-1 text-[11px]">Full Name</Label>
                  <div className="relative group">
                    <User className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                    <Input
                      id="displayName"
                      placeholder="John Doe"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required
                      className="pl-14 premium-input"
                    />
                  </div>
                </div>
                <div className="space-y-2.5">
                  <Label htmlFor="username" className="ios-section-title px-0 ml-1 text-[11px]">Unique ID</Label>
                  <div className="relative group">
                    <AtSign className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                    <Input
                      id="username"
                      placeholder="johndoe"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className="pl-14 premium-input"
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-2.5">
                <Label htmlFor="email" className="ios-section-title px-0 ml-1 text-[11px]">Email Address</Label>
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

              <div className="space-y-2.5">
                <Label htmlFor="password" className="ios-section-title px-0 ml-1 text-[11px]">Encrypted Key</Label>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Min. 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-14 premium-input"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-8 pt-6 px-10 pb-10">
              <Button variant="gradient" className="w-full h-16 rounded-[22px] text-xl font-black shadow-3xl group" type="submit" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-4">
                    <div className="h-6 w-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                    Syncing...
                  </span>
                ) : (
                  <span className="flex items-center gap-3">
                    Initialize Workspace <Zap className="h-5 w-5 fill-current" />
                  </span>
                )}
              </Button>
              <div className="text-[15px] text-center text-slate-400 font-bold">
                Already part of the league?{' '}
                <Link href="/login" className="text-primary font-black hover:underline">
                  Sign in
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>

        <p className="mt-12 text-center text-[11px] text-slate-300 font-black px-12 leading-relaxed uppercase tracking-[0.25em]">
          Powered by AQA Studio Cloud
        </p>
      </motion.div>
    </div>
  );
}
