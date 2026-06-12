'use client';

import Link from 'next/link';
import { ArrowRight, Lock, MessageSquare, Shield, Zap, Star, Sparkles, Globe, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAFC] text-[#111111] selection:bg-primary selection:text-white">
      {/* Premium Header */}
      <header className="px-6 md:px-12 h-20 flex items-center bg-[#FAFAFC]/80 backdrop-blur-xl sticky top-0 z-50">
        <Link className="flex items-center gap-3 group" href="/">
          <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-black/5 transition-transform group-hover:scale-110 group-active:scale-95">
            <Zap className="text-white h-6 w-6 fill-current" />
          </div>
          <span className="text-2xl font-black tracking-tighter">AQA</span>
        </Link>
        <nav className="ml-auto hidden md:flex gap-10 items-center">
          <Link className="text-[15px] font-bold text-[#8E8E93] hover:text-primary transition-colors" href="#features">Features</Link>
          <Link className="text-[15px] font-bold text-[#8E8E93] hover:text-primary transition-colors" href="/login">Login</Link>
          <Button asChild className="rounded-full h-11 px-8 shadow-xl shadow-primary/10">
            <Link href="/register">Get Started</Link>
          </Button>
        </nav>
        <div className="ml-auto md:hidden">
           <Button asChild size="sm" className="rounded-full h-10 px-5">
             <Link href="/login">Login</Link>
           </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Modern Hero Section */}
        <section className="relative pt-24 pb-32 md:pt-40 md:pb-48 overflow-hidden px-6">
          <div className="container mx-auto relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white shadow-ios border border-white/50 text-[13px] font-black uppercase tracking-widest text-primary mb-10"
            >
              <Star className="h-4 w-4 fill-primary" />
              <span>Version 3.0 is live</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
              className="text-[48px] md:text-[84px] leading-[0.9] font-black tracking-tighter mb-10"
            >
              Ask Anything. <br />
              <span className="text-primary/10 bg-clip-text bg-gradient-to-br from-primary to-primary/40 text-transparent">Stay Anonymous.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-lg md:text-2xl text-[#8E8E93] mb-14 max-w-2xl mx-auto leading-relaxed font-medium"
            >
              The most premium anonymous Q&A platform ever built. 
              Minimalist design, Gemini AI protection, and instant sync.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex flex-col sm:flex-row justify-center gap-5"
            >
              <Button asChild size="lg" className="h-16 px-12 rounded-[22px] text-lg font-black shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
                <Link href="/register">
                  Create Your Link <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-16 px-12 rounded-[22px] text-lg font-black bg-white/50 border-[#E5E5EA] backdrop-blur-sm hover:bg-white transition-all">
                <Link href="#features">Learn More</Link>
              </Button>
            </motion.div>
          </div>
          
          {/* Visual Elements */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[1200px] h-[600px] opacity-20 pointer-events-none -z-10">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary rounded-full blur-[160px]" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500 rounded-full blur-[140px]" />
          </div>
        </section>

        {/* Feature Grid with Soft Cards */}
        <section id="features" className="py-32 px-6 bg-white rounded-t-[64px] shadow-[0_-40px_100px_rgba(0,0,0,0.02)]">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-24">
              <motion.div 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="ios-section-title mb-4"
              >
                Core Intelligence
              </motion.div>
              <h2 className="text-[40px] md:text-[56px] font-black tracking-tighter leading-tight">Built for modern creators.</h2>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: Lock,
                  title: "Ghost Protocol",
                  desc: "Military-grade anonymity. We don't track your identity, only your curiosity.",
                  color: "from-blue-500 to-cyan-400"
                },
                {
                  icon: Sparkles,
                  title: "Gemini AI",
                  desc: "Advanced neural moderation filters toxicity and spam before it reaches you.",
                  color: "from-purple-600 to-pink-500"
                },
                {
                  icon: Globe,
                  title: "Universal Sync",
                  desc: "Seamless real-time synchronization between Android and Web applications.",
                  color: "from-orange-500 to-yellow-400"
                }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="ios-card group p-10 bg-[#FAFAFC] border-none"
                >
                  <div className={`h-16 w-16 bg-gradient-to-br ${feature.color} rounded-[22px] flex items-center justify-center mb-8 shadow-xl shadow-black/5`}>
                    <feature.icon className="h-8 w-8 text-white stroke-[2.5px]" />
                  </div>
                  <h3 className="text-2xl font-black mb-4 tracking-tight">{feature.title}</h3>
                  <p className="text-[#8E8E93] leading-relaxed text-[16px] font-medium">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 px-6 bg-white overflow-hidden">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="container mx-auto max-w-5xl bg-primary rounded-[48px] p-12 md:p-24 text-center text-white relative shadow-3xl shadow-primary/30"
          >
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none overflow-hidden rounded-[48px]">
               <div className="absolute -top-1/2 -left-1/4 w-full h-full bg-white rounded-full blur-[100px]" />
            </div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-10 relative z-10">Start your <br className="md:hidden" /> AQA journey.</h2>
            <p className="text-white/60 text-lg md:text-xl font-bold mb-14 max-w-xl mx-auto relative z-10">
              Join thousands of users who are already receiving honest feedback in style.
            </p>
            <Button asChild size="lg" className="h-16 px-12 rounded-[22px] bg-white text-primary text-xl font-black hover:bg-white/90 active:scale-95 transition-all relative z-10 shadow-xl shadow-black/10">
              <Link href="/register">Create Your Link</Link>
            </Button>
          </motion.div>
        </section>
      </main>

      <footer className="bg-white px-8 md:px-16 py-16 border-t border-[#F2F2F7]">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="flex flex-col items-center md:items-start gap-4">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
                  <Zap className="text-white h-5 w-5 fill-current" />
                </div>
                <span className="text-2xl font-black tracking-tighter uppercase">AQA</span>
              </div>
              <p className="text-[#8E8E93] font-bold text-sm">Ask Anything. Stay Anonymous.</p>
            </div>
            
            <nav className="flex flex-wrap justify-center gap-8 text-[14px] font-black uppercase tracking-widest text-[#8E8E93]">
              <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-primary transition-colors">Support</Link>
              <Link href="#" className="hover:text-primary transition-colors">Twitter</Link>
            </nav>
            
            <div className="flex items-center gap-2 px-4 py-2 bg-[#FAFAFC] rounded-full border border-[#E5E5EA]">
              <Heart className="h-3 w-3 text-destructive fill-destructive" />
              <span className="text-[12px] font-black text-[#111111]">Built for everyone.</span>
            </div>
          </div>
          <div className="mt-16 pt-8 border-t border-[#F2F2F7] text-center">
            <p className="text-[12px] text-[#8E8E93] font-bold">
              © 2026 AQA Platform. All rights reserved. Designed for excellence.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
