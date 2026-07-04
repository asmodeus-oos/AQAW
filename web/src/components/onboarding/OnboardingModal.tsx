'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, MessageSquare, Link2, Share, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { createClient } from '@/lib/supabase';

const STEPS = [
  {
    title: 'Welcome to AQA',
    description: 'The easiest way to receive anonymous messages and questions from your audience.',
    icon: <Sparkles className="w-12 h-12 text-primary" />
  },
  {
    title: 'Share Your Link',
    description: 'Copy your unique link and paste it in your Instagram bio, stories, or anywhere else.',
    icon: <Link2 className="w-12 h-12 text-primary" />
  },
  {
    title: 'Get Messages',
    description: 'Receive messages instantly in your inbox. No one will know who sent them.',
    icon: <MessageSquare className="w-12 h-12 text-primary" />
  },
  {
    title: 'Reply Publicly',
    description: 'Generate beautiful image cards of your replies and share them directly to your stories.',
    icon: <Share className="w-12 h-12 text-primary" />
  }
];

export function OnboardingModal({ userProfile, onComplete }: { userProfile: any; onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (userProfile && userProfile.has_completed_onboarding === false) {
      setIsVisible(true);
    }
  }, [userProfile]);

  const handleNext = async () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Complete onboarding
      setIsVisible(false);
      await supabase
        .from('profiles')
        .update({ has_completed_onboarding: true })
        .eq('id', userProfile.id);
      onComplete();
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-full max-w-md"
      >
        <Card className="p-8 flex flex-col items-center text-center">
          <div className="bg-primary/10 p-4 rounded-full mb-6">
            {STEPS[currentStep].icon}
          </div>
          
          <h2 className="text-h2 mb-4">{STEPS[currentStep].title}</h2>
          <p className="text-body text-textSecondary mb-8">
            {STEPS[currentStep].description}
          </p>

          <div className="flex gap-2 mb-8">
            {STEPS.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-300 ${i === currentStep ? 'w-8 bg-primary' : 'w-2 bg-border'}`}
              />
            ))}
          </div>

          <Button onClick={handleNext} className="w-full">
            {currentStep === STEPS.length - 1 ? 'Get Started' : 'Continue'}
          </Button>
        </Card>
      </motion.div>
    </div>
  );
}
