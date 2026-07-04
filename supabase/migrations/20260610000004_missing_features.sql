-- ============================================
-- ADD MISSING FEATURES SCHEMA
-- ============================================

-- 1. Add deleted_at to replies for soft-deletion
ALTER TABLE public.replies ADD COLUMN deleted_at timestamptz;

-- 2. User Labels (for categorization in inbox)
CREATE TABLE IF NOT EXISTS public.user_labels (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  color text DEFAULT '#8E8E93',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, name)
);

-- 3. Question Labels (Join Table)
CREATE TABLE IF NOT EXISTS public.question_labels (
  question_id uuid REFERENCES public.questions(id) ON DELETE CASCADE NOT NULL,
  label_id uuid REFERENCES public.user_labels(id) ON DELETE CASCADE NOT NULL,
  PRIMARY KEY (question_id, label_id)
);

-- 4. Blocked Users (Privacy)
CREATE TABLE IF NOT EXISTS public.blocked_users (
  blocker_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  blocked_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id)
);

-- 5. User Device Tokens (Push Notifications)
CREATE TABLE IF NOT EXISTS public.user_device_tokens (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  token text NOT NULL,
  platform text NOT NULL,
  last_used_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, token)
);

-- 6. Analytics Events (Granular tracking)
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  event_type text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_user_labels_user_id ON public.user_labels(user_id);
CREATE INDEX idx_question_labels_question_id ON public.question_labels(question_id);
CREATE INDEX idx_blocked_users_blocker_id ON public.blocked_users(blocker_id);
CREATE INDEX idx_user_device_tokens_user_id ON public.user_device_tokens(user_id);
CREATE INDEX idx_analytics_events_user_id ON public.analytics_events(user_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE public.user_labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_device_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- User Labels RLS
CREATE POLICY "Users can manage their own labels" 
  ON public.user_labels 
  FOR ALL 
  USING (auth.uid() = user_id) 
  WITH CHECK (auth.uid() = user_id);

-- Question Labels RLS
-- A user can manage question_labels if they own the label
CREATE POLICY "Users can manage labels on questions" 
  ON public.question_labels 
  FOR ALL 
  USING (
    EXISTS (SELECT 1 FROM public.user_labels WHERE id = label_id AND user_id = auth.uid())
  ) 
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.user_labels WHERE id = label_id AND user_id = auth.uid())
  );

-- Blocked Users RLS
CREATE POLICY "Users can manage their blocked list" 
  ON public.blocked_users 
  FOR ALL 
  USING (auth.uid() = blocker_id) 
  WITH CHECK (auth.uid() = blocker_id);

-- User Device Tokens RLS
CREATE POLICY "Users can manage their device tokens" 
  ON public.user_device_tokens 
  FOR ALL 
  USING (auth.uid() = user_id) 
  WITH CHECK (auth.uid() = user_id);

-- Analytics Events RLS (Insert Only for users, read for users)
CREATE POLICY "Users can view their own events" 
  ON public.analytics_events 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own events" 
  ON public.analytics_events 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Add updated_at trigger for user_labels
CREATE TRIGGER on_user_labels_updated
  BEFORE UPDATE ON public.user_labels
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- End of migration
