'use client';

import Link from 'next/link';
import { ArrowRight, Lock, MessageSquare, Shield, Zap, Star, Sparkles, Globe, Heart, Play, MousePointer2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-mesh text-[#0F172A] selection:bg-primary/20 selection:text-primary overflow-hidden">
      {/* Immersive Header */}
      <header className="px-8 md:px-16 h-24 flex items-center bg-white/40 backdrop-blur-xl sticky top-0 z-50 border-b border-white/50">
        <Link className="flex items-center gap-4 group" href="/">
          <div className="h-12 w-12 bg-gradient-to-br from-primary to-[#818CF8] rounded-[18px] flex items-center justify-center shadow-2xl shadow-primary/20 transition-transform group-hover:rotate-12 group-active:scale-90">
            <Zap className="text-white h-7 w-7 fill-current" />
          </div>
          <span className="text-3xl font-black tracking-tighter">AQA</span>
        </Link>
        <nav className="ml-auto hidden lg:flex gap-12 items-center">
          <Link className="text-[15px] font-black text-slate-400 hover:text-primary transition-all uppercase tracking-widest" href="#features">Features</Link>
          <Link className="text-[15px] font-black text-slate-400 hover:text-primary transition-all uppercase tracking-widest" href="/login">Login</Link>
          <Button asChild variant="gradient" className="rounded-full h-14 px-10">
            <Link href="/register">Get Started Free</Link>
          </Button>
        </nav>
        <div className="ml-auto lg:hidden">
           <Button asChild size="sm" className="rounded-full h-12 px-6">
             <Link href="/login">Login</Link>
           </Button>
        </div>
      </header>

      <main className="flex-1 relative">
        {/* Kinetic Hero Section */}
        <section className="relative pt-32 pb-40 md:pt-48 md:pb-64 px-8 overflow-visible">
          <div className="container mx-auto relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-white shadow-premium border border-white text-[13px] font-black uppercase tracking-[0.2em] text-primary mb-12"
            >
              <Sparkles className="h-4 w-4 fill-primary" />
              <span>Next-Gen Anonymous Q&A</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
              className="text-[60px] md:text-[110px] leading-[0.85] font-black tracking-tighter mb-12"
            >
              Ask Anything. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-br from-primary via-[#818CF8] to-[#C084FC]">Stay Anonymous.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-lg md:text-2xl text-slate-400 mb-16 max-w-3xl mx-auto leading-relaxed font-bold"
            >
              Experience the future of feedback. Minimalist by design, 
              protected by Gemini AI, and built for modern creators.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="flex flex-col sm:flex-row justify-center gap-6"
            >
              <Button asChild size="lg" className="h-18 px-14 rounded-[28px] text-xl font-black shadow-3xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all group overflow-hidden">
                <Link href="/register" className="flex items-center gap-3">
                  Start Your Journey <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-18 px-14 rounded-[28px] text-xl font-black bg-white/50 backdrop-blur-md border-white hover:bg-white transition-all shadow-premium">
                <Link href="#features">Watch Demo</Link>
              </Button>
            </motion.div>
          </div>
          
          {/* Dynamic Background Blobs */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none -z-10">
            <motion.div 
              animate={{ 
                x: [0, 100, 0], 
                y: [0, -50, 0],
                rotate: [0, 180, 360]
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute top-0 right-[10%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" 
            />
            <motion.div 
              animate={{ 
                x: [0, -80, 0], 
                y: [0, 100, 0],
                rotate: [360, 180, 0]
              }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              className="absolute bottom-0 left-[10%] w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[140px]" 
            />
          </div>
        </section>

        {/* Feature Experience Grid */}
        <section id="features" className="py-40 px-8 bg-white rounded-t-[80px] shadow-[0_-40px_100px_rgba(0,0,0,0.03)] relative z-20">
          <div className="container mx-auto max-w-7xl">
            <div className="flex flex-col lg:flex-row items-end justify-between gap-12 mb-32">
              <div className="max-w-2xl text-left">
                <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="ios-section-title mb-6">Built for impact</motion.div>
                <h2 className="text-[50px] md:text-[72px] font-black tracking-tighter leading-[0.9] mb-8">The toolkit for <br /> authentic connection.</h2>
              </div>
              <p className="text-xl text-slate-400 font-bold max-w-sm pb-2">
                We combined elite engineering with high-end design to create a Q&A experience that feels truly premium.
              </p>
            </div>

            <div className="grid gap-10 md:grid-cols-3">
              {[
                {
                  icon: Lock,
                  title: "Ghost Core",
                  desc: "Zero-knowledge encryption for all messages. Your identity is a literal void.",
                  color: "from-blue-600 to-indigo-500"
                },
                {
                  icon: Sparkles,
                  title: "Neural Filter",
                  desc: "Gemini 1.5 Pro analyzes every character to ensure a toxicity-free workspace.",
                  color: "from-purple-600 to-pink-500"
                },
                {
                  icon: Globe,
                  title: "Omni-Sync",
                  desc: "One account, infinite devices. Your data follows you across the digital universe.",
                  color: "from-orange-500 to-rose-400"
                }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.6 }}
                  className="premium-card p-12 bg-slate-50/50 border-none group"
                >
                  <div className={`h-20 w-20 bg-gradient-to-br ${feature.color} rounded-[28px] flex items-center justify-center mb-10 shadow-2xl shadow-black/5 group-hover:scale-110 transition-transform duration-500`}>
                    <feature.icon className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-3xl font-black mb-6 tracking-tighter">{feature.title}</h3>
                  <p className="text-slate-400 leading-relaxed text-[17px] font-bold">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Immersive CTA */}
        <section className="py-40 px-8 bg-white relative overflow-hidden">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="container mx-auto max-w-6xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] rounded-[64px] p-16 md:p-32 text-center text-white relative shadow-3xl group"
          >
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-5xl md:text-8xl font-black tracking-tighter mb-12 leading-none">Ready to <br /> transform?</h2>
              <p className="text-slate-400 text-xl md:text-2xl font-bold mb-16 max-w-2xl mx-auto leading-relaxed">
                Join the elite league of creators who value privacy, speed, and beautiful interfaces.
              </p>
              <Button asChild size="lg" variant="gradient" className="h-20 px-16 rounded-[32px] text-2xl font-black hover:scale-105 active:scale-95 transition-all shadow-3xl">
                <Link href="/register">Claim Your Link Now</Link>
              </Button>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="bg-white px-8 md:px-16 py-24 border-t border-slate-100">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row justify-between items-start gap-20">
            <div className="max-w-sm">
              <div className="flex items-center gap-4 mb-8">
                <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center">
                  <Zap className="text-white h-6 w-6 fill-current" />
                </div>
                <span className="text-3xl font-black tracking-tighter uppercase">AQA</span>
              </div>
              <p className="text-slate-400 font-bold text-lg leading-relaxed">
                The most sophisticated anonymous interaction layer ever built for the modern web.
              </p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-20">
               <div className="space-y-6">
                 <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-slate-300">Product</h4>
                 <nav className="flex flex-col gap-4 font-black text-[15px]">
                    <Link href="#" className="hover:text-primary transition-colors">Features</Link>
                    <Link href="#" className="hover:text-primary transition-colors">Analytics</Link>
                    <Link href="#" className="hover:text-primary transition-colors">Integrations</Link>
                 </nav>
               </div>
               <div className="space-y-6">
                 <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-slate-300">Platform</h4>
                 <nav className="flex flex-col gap-4 font-black text-[15px]">
                    <Link href="/login" className="hover:text-primary transition-colors">Sign In</Link>
                    <Link href="/register" className="hover:text-primary transition-colors">Register</Link>
                    <Link href="#" className="hover:text-primary transition-colors">Support</Link>
                 </nav>
               </div>
               <div className="space-y-6">
                 <h4 className="text-[12px] font-black uppercase tracking-[0.2em] text-slate-300">Legal</h4>
                 <nav className="flex flex-col gap-4 font-black text-[15px]">
                    <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
                    <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
                 </nav>
               </div>
            </div>
          </div>
          <div className="mt-32 pt-12 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-6">
            <p className="text-[14px] text-slate-300 font-black">
              © 2026 AQA Studio Inc. All rights reserved.
            </p>
            <div className="flex items-center gap-6 grayscale opacity-30 hover:grayscale-0 hover:opacity-100 transition-all cursor-default">
              <span className="font-black text-2xl italic tracking-tighter">PREMIUM</span>
              <span className="font-black text-2xl italic tracking-tighter">SECURE</span>
              <span className="font-black text-2xl italic tracking-tighter">ELITE</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
