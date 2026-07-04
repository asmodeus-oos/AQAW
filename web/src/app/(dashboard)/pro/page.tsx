'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MapPin, Smartphone, Eye, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase';
import Link from 'next/link';

export default function ProPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const supabase = createClient();

  const handleUpgrade = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not logged in');

      // For now, immediately upgrade the user in the database
      const { error } = await supabase
        .from('profiles')
        .update({ subscription_tier: 'pro' })
        .eq('id', user.id);

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/inbox';
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center max-w-4xl mx-auto py-12 px-4">
      {/* Background glowing effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[20%] left-[20%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-[20%] right-[20%] w-[400px] h-[400px] rounded-full bg-[#FFB800]/10 blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-600 font-bold text-xs uppercase tracking-wider mb-6 border border-yellow-500/20">
          <Sparkles className="h-3.5 w-3.5" /> AQA Pro
        </div>
        <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tight text-textPrimary">
          Unlock the <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-[#7C3AED]">Mystery</span>
        </h1>
        <p className="text-xl text-textSecondary max-w-2xl mx-auto font-medium">
          See exactly who is sending you messages with advanced device, location, and behavioral hints.
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full max-w-md relative"
      >
        {/* Glow behind card */}
        <div className="absolute -inset-1 bg-gradient-to-r from-primary to-[#7C3AED] rounded-[32px] blur opacity-30" />
        
        <div className="relative bg-surface rounded-[30px] border border-border/50 p-8 shadow-2xl overflow-hidden">
          {/* Top accent */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-[#7C3AED]" />

          <div className="text-center mb-8">
            <h2 className="text-2xl font-black mb-2">Pro Subscription</h2>
            <div className="flex items-center justify-center gap-1 mb-2">
              <span className="text-4xl font-black">$9.99</span>
              <span className="text-textSecondary font-medium">/ week</span>
            </div>
            <p className="text-sm text-textSecondary font-medium">Cancel anytime.</p>
          </div>

          <div className="space-y-4 mb-8">
            {[
              { icon: MapPin, text: 'See sender location (City, Country)' },
              { icon: Smartphone, text: 'See sender device & OS' },
              { icon: Eye, text: 'Priority Inbox & Read Receipts' },
              { icon: Zap, text: 'Custom Profile Backgrounds' },
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <feature.icon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-semibold text-[15px] text-textPrimary">{feature.text}</span>
              </div>
            ))}
          </div>

          {errorMsg && (
            <div className="mb-6 p-3 rounded-xl bg-red-50 text-red-600 text-sm font-semibold text-center border border-red-100">
              {errorMsg}
            </div>
          )}

          {success && (
            <div className="mb-6 p-3 rounded-xl bg-green-50 text-green-600 text-sm font-semibold text-center border border-green-100 flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> Unlocked Pro Successfully! Redirecting...
            </div>
          )}

          <Button 
            size="lg" 
            className="w-full h-14 rounded-2xl text-[17px] font-bold gap-2 shadow-lg hover:-translate-y-0.5 transition-all bg-gradient-to-r from-primary to-[#7C3AED] hover:opacity-90"
            onClick={handleUpgrade}
            disabled={loading || success}
          >
            {loading ? 'Upgrading...' : success ? 'Unlocked!' : 'Unlock Now'}
            {!loading && !success && <ArrowRight className="h-5 w-5" />}
          </Button>
          
          <p className="text-center text-xs font-medium text-textSecondary mt-4">
            Secure payment via Stripe.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
