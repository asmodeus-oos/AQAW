-- Migration: Add onboarding flag to profiles
ALTER TABLE public.profiles 
ADD COLUMN has_completed_onboarding boolean DEFAULT false;

-- Update existing profiles to true so existing users aren't forced to onboard
UPDATE public.profiles SET has_completed_onboarding = true;
