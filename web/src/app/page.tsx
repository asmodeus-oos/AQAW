'use client';

import Link from 'next/link';
import { ArrowRight, Lock, MessageSquare, Shield, Zap, Star, Sparkles, Globe, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Apple-style Top Navigation */}
      <header className="px-6 md:px-12 h-[72px] flex items-center bg-surface/80 backdrop-blur-xl sticky top-0 z-50 border-b border-border">
        <Link className="flex items-center gap-3 group outline-none" href="/">
          <div className="h-8 w-8 bg-textPrimary rounded-xl flex items-center justify-center transition-transform group-active:scale-95">
            <span className="text-white font-bold text-lg leading-none">A</span>
          </div>
          <span className="text-[18px] font-bold tracking-tight text-textPrimary">AQA</span>
        </Link>
        <nav className="ml-auto hidden md:flex gap-8 items-center">
          <Link className="text-[14px] font-medium text-textSecondary hover:text-textPrimary transition-colors outline-none" href="#features">Features</Link>
          <Link className="text-[14px] font-medium text-textSecondary hover:text-textPrimary transition-colors outline-none" href="/login">Login</Link>
          <Button asChild size="sm" className="rounded-full px-6">
            <Link href="/register">Get Started</Link>
          </Button>
        </nav>
        <div className="ml-auto md:hidden">
           <Button asChild size="sm" className="rounded-full px-5">
             <Link href="/login">Login</Link>
           </Button>
        </div>
      </header>

      <main className="flex-1">
        {/* Clean Hero Section */}
        <section className="relative pt-24 pb-32 overflow-hidden px-6">
          <div className="container mx-auto relative z-10 text-center max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border shadow-sm text-[12px] font-semibold text-textSecondary mb-10"
            >
              <Sparkles className="h-3.5 w-3.5 text-textPrimary" />
              <span>AQA Version 6.0</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              className="text-display mb-8"
            >
              Honest feedback. <br />
              <span className="text-textSecondary">Zero identity.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-h2 text-textSecondary mb-14 max-w-2xl mx-auto font-medium"
            >
              The premium anonymous Q&A platform built for modern creators. 
              Protected by AI, synced in real-time.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex flex-col sm:flex-row justify-center gap-4"
            >
              <Button asChild size="lg" className="rounded-full px-8 font-semibold text-[16px]">
                <Link href="/register">
                  Start for free
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-8 font-semibold text-[16px]">
                <Link href="#features">Learn more</Link>
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-24 px-6 bg-surface border-y border-border">
          <div className="container mx-auto max-w-5xl">
            <div className="text-center mb-16">
              <h2 className="text-h1 mb-4">Everything you need.</h2>
              <p className="text-body max-w-xl mx-auto">
                Built with precision engineering and high-end design principles to create a seamless experience.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: Lock,
                  title: "Total Anonymity",
                  desc: "Zero-knowledge routing ensures the sender's identity remains completely hidden."
                },
                {
                  icon: Shield,
                  title: "Neural Moderation",
                  desc: "Integrated AI analyzes and filters out toxicity before it reaches your inbox."
                },
                {
                  icon: Globe,
                  title: "Real-time Sync",
                  desc: "Messages appear instantly across all your devices without refreshing."
                }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                  className="aqa-card p-8 group hover:border-textSecondary/30 transition-colors"
                >
                  <div className="h-12 w-12 bg-background rounded-xl flex items-center justify-center mb-6 border border-border">
                    <feature.icon className="h-5 w-5 text-textPrimary" />
                  </div>
                  <h3 className="text-h3 mb-2">{feature.title}</h3>
                  <p className="text-body">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 px-6 bg-background">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="container mx-auto max-w-4xl text-center"
          >
            <h2 className="text-h1 mb-6">Ready to get started?</h2>
            <p className="text-body mb-10 max-w-xl mx-auto">
              Join thousands of users receiving honest, constructive feedback through a beautiful interface.
            </p>
            <Button asChild size="lg" className="rounded-full px-10 text-[16px]">
              <Link href="/register">Create Account</Link>
            </Button>
          </motion.div>
        </section>
      </main>

      <footer className="bg-surface px-6 py-12 border-t border-border">
        <div className="container mx-auto max-w-5xl flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 bg-textPrimary rounded-md flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">A</span>
            </div>
            <span className="text-[14px] font-semibold text-textPrimary">AQA</span>
          </div>
          
          <nav className="flex gap-6 text-[13px] font-medium text-textSecondary">
            <Link href="/terms" className="hover:text-textPrimary transition-colors">Terms</Link>
            <Link href="/privacy" className="hover:text-textPrimary transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-textPrimary transition-colors">Twitter</Link>
          </nav>
          
          <p className="text-[13px] text-textSecondary font-medium">
            © 2026 AQA Platform.
          </p>
        </div>
      </footer>
    </div>
  );
}
