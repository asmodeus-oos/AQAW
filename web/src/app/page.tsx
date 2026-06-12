'use client';

import Link from 'next/link';
import { ArrowRight, Lock, MessageSquare, Shield, Zap, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F2F2F7]">
      <header className="px-6 h-16 flex items-center bg-[#F2F2F7]/80 backdrop-blur-md sticky top-0 z-50">
        <Link className="flex items-center gap-2" href="/">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">A</span>
          </div>
          <span className="text-xl font-bold tracking-tight">AQA</span>
        </Link>
        <nav className="ml-auto flex gap-6 items-center">
          <Link className="text-[15px] font-medium text-secondary-foreground/70 hover:text-primary transition-colors" href="/login">
            Login
          </Link>
          <Button asChild size="sm" className="h-9 px-4 rounded-full">
            <Link href="/register">Get Started</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 overflow-hidden">
          <div className="container px-6 mx-auto relative z-10">
            <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[13px] font-bold mb-8"
              >
                <Star className="h-3 w-3 fill-primary" />
                <span>The #1 Q&A Platform for Android & Web</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="ios-display-title text-5xl md:text-7xl mb-8"
              >
                Ask Anything. <br />
                <span className="text-primary">Stay Anonymous.</span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-lg md:text-xl text-secondary-foreground/60 mb-12 max-w-2xl leading-relaxed"
              >
                Connect with your audience through honest, unfiltered feedback. 
                Premium experience, AI moderation, and total privacy built-in.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Button asChild size="lg" className="h-14 px-8 rounded-full shadow-lg shadow-primary/20">
                  <Link href="/register">
                    Create Your Link <ArrowRight className="ml-2 h-5 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-14 px-8 rounded-full bg-white border-[#C6C6C8]/40 hover:bg-[#E5E5EA]">
                  <Link href="#features">Explore Features</Link>
                </Button>
              </motion.div>
            </div>
          </div>
          
          {/* Subtle Background Elements */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] bg-primary/5 rounded-full blur-3xl -z-10" />
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-white rounded-t-[48px]">
          <div className="container px-6 mx-auto">
            <div className="text-center mb-20">
              <h2 className="text-3xl font-bold mb-4 tracking-tight">Built for honesty.</h2>
              <p className="text-secondary-foreground/60 max-w-xl mx-auto">
                Everything you need to manage your anonymous interactions with style and security.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: Lock,
                  title: "Total Privacy",
                  desc: "Military-grade encryption for your identity. Send and receive questions with complete peace of mind.",
                  color: "bg-blue-500"
                },
                {
                  icon: Shield,
                  title: "AI Moderation",
                  desc: "Advanced Gemini AI filters toxicity, spam, and abuse before it ever touches your inbox.",
                  color: "bg-purple-500"
                },
                {
                  icon: Zap,
                  title: "Real-time Sync",
                  desc: "Your inbox updates instantly across all your devices. Never miss a question again.",
                  color: "bg-orange-500"
                }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="ios-card p-8 group hover:-translate-y-1 transition-transform"
                >
                  <div className={`h-12 w-12 ${feature.color} rounded-2xl flex items-center justify-center mb-6 shadow-inner`}>
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 tracking-tight">{feature.title}</h3>
                  <p className="text-secondary-foreground/60 leading-relaxed text-[15px]">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <section className="py-24 bg-white border-t border-[#C6C6C8]/20">
          <div className="container px-6 mx-auto flex flex-col items-center">
            <div className="flex flex-wrap justify-center gap-12 grayscale opacity-40">
              <span className="text-2xl font-black italic">TRUSTED</span>
              <span className="text-2xl font-black italic">BY</span>
              <span className="text-2xl font-black italic">CREATORS</span>
              <span className="text-2xl font-black italic">EVERYWHERE</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white px-6 py-12 border-t border-[#C6C6C8]/20">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">A</span>
              </div>
              <span className="text-xl font-bold tracking-tight">AQA</span>
            </div>
            <nav className="flex gap-8 text-[14px] font-medium text-secondary-foreground/60">
              <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
              <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-primary transition-colors">Twitter</Link>
              <Link href="#" className="hover:text-primary transition-colors">Instagram</Link>
            </nav>
            <p className="text-[13px] text-secondary-foreground/40 font-medium">
              © 2026 AQA Platform. Crafted with precision.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
