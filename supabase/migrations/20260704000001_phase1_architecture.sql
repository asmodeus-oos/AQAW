-- Phase 1 Architecture Schema Update

-- 1. Profiles Update
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'free',
ADD COLUMN IF NOT EXISTS subscription_status TEXT,
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
ADD COLUMN IF NOT EXISTS custom_domain TEXT UNIQUE;

-- 2. Questions Update
ALTER TABLE public.questions
ADD COLUMN IF NOT EXISTS sender_hash TEXT,
ADD COLUMN IF NOT EXISTS ai_sentiment_score JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS is_flagged BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS flagged_reason TEXT;

-- 3. Replies Table
CREATE TABLE IF NOT EXISTS public.replies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    media_url TEXT,
    text_overlay_coords JSONB,
    background_theme_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(question_id)
);

-- 4. Reports Table
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
    reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Blocks Table
CREATE TABLE IF NOT EXISTS public.blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blocker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    blocked_hash TEXT NOT NULL, -- The sender_hash being blocked
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(blocker_id, blocked_hash)
);

-- RLS Policies for new tables
ALTER TABLE public.replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;

-- Replies RLS
CREATE POLICY "Users can manage their own replies" ON public.replies
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view replies" ON public.replies
FOR SELECT USING (true);

-- Reports RLS
CREATE POLICY "Users can create reports" ON public.reports
FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users can view their own reports" ON public.reports
FOR SELECT USING (auth.uid() = reporter_id);

-- Blocks RLS
CREATE POLICY "Users can manage their blocks" ON public.blocks
FOR ALL USING (auth.uid() = blocker_id);

-- Update questions RLS to enforce blocks
-- Note: This is an additive policy. Existing policies must allow receiver to view their questions.
-- We might need to adjust the insert policy on questions to prevent blocked hashes from inserting.
