-- Fix for Phase 1 replies columns
ALTER TABLE public.replies
ADD COLUMN IF NOT EXISTS media_url TEXT,
ADD COLUMN IF NOT EXISTS text_overlay_coords JSONB,
ADD COLUMN IF NOT EXISTS background_theme_id TEXT;
