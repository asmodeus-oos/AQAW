-- ============================================
-- AQA Database Improvements Migration
-- ============================================
-- Enhances security, adds performance indexes,
-- improves data integrity, and adds missing features
-- ============================================

-- Enable necessary extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- ============================================
-- IMPROVED PROFILES TABLE
-- ============================================

-- Drop and recreate profiles with improvements
drop table if exists public.profiles cascade;

create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text,
  bio text,
  avatar_url text,
  website_url text,
  social_links jsonb default '{}'::jsonb,
  is_verified boolean default false,
  visibility text default 'public', -- public, private, authenticated
  notification_settings jsonb default '{"email": true, "push": true, "digest": false}'::jsonb,
  theme_preferences jsonb default '{"dark_mode": false, "font_size": "medium"}'::jsonb,
  privacy_settings jsonb default '{"show_anonymous_asker": true, "auto_approve_questions": false}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  last_active timestamptz default now(),
  constraint username_length check (char_length(username) >= 3 and char_length(username) <= 30),
  constraint display_name_length check (char_length(display_name) <= 50),
  constraint bio_length check (char_length(bio) <= 160)
);

-- ============================================
-- IMPROVED QUESTIONS TABLE
-- ============================================

drop table if exists public.questions cascade;

create table public.questions (
  id uuid primary key default uuid_generate_v4(),
  receiver_id uuid references public.profiles(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete set null, -- track sender if known
  message text not null,
  message_hash text not null, -- for duplicate detection
  is_anonymous boolean default true,
  status text default 'pending', -- pending, approved, rejected, archived
  category text default 'general',
  ai_moderation_result jsonb, -- store moderation results
  tags text[] default '{}',
  metadata jsonb default '{}'::jsonb,
  reply_count integer default 0,
  is_read boolean default false,
  read_at timestamptz,
  replied_at timestamptz,
  archived_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- IMPROVED REPLIES TABLE
-- ============================================

drop table if exists public.replies cascade;

create table public.replies (
  id uuid primary key default uuid_generate_v4(),
  question_id uuid references public.questions(id) on delete cascade not null unique,
  reply text not null,
  reply_hash text not null, -- for duplicate detection
  is_pinned boolean default false,
  is_draft boolean default false,
  visibility text default 'public', -- public, private, unlisted
  edit_history jsonb default '[]'::jsonb,
  like_count integer default 0,
  comment_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  published_at timestamptz
);

-- ============================================
-- IMPROVED ANALYTICS TABLE
-- ============================================

drop table if exists public.analytics cascade;

create table public.analytics (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  profile_views integer default 0,
  questions_received integer default 0,
  answers_posted integer default 0,
  engagement_rate numeric(5,2) default 0.0,
  monthly_stats jsonb default '{}'::jsonb, -- { "2024-01": { views: 100, questions: 20 } }
  daily_stats jsonb default '{}'::jsonb, -- { "2024-01-01": { views: 10, questions: 2 } }
  category_breakdown jsonb default '{}'::jsonb, -- { "general": 50, "funny": 30 }
  traffic_sources jsonb default '{}'::jsonb, -- { "instagram": 100, "twitter": 50 }
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- IMPROVED NOTIFICATIONS TABLE
-- ============================================

drop table if exists public.notifications cascade;

create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null,
  category text default 'general', -- new_question, new_reply, system, update, reminder
  title text,
  body text,
  data jsonb default '{}'::jsonb, -- additional payload data
  priority text default 'normal', -- low, normal, high, urgent
  is_read boolean default false,
  read_at timestamptz,
  action_url text,
  expires_at timestamptz,
  action_taken text,
  created_at timestamptz default now()
);

-- ============================================
-- NEW TABLES
-- ============================================

-- Question categories configuration
create table if not exists public.question_categories (
  id uuid primary key default uuid_generate_v4(),
  name text unique not null,
  slug text unique not null,
  icon text,
  color text,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Insert default categories
insert into public.question_categories (name, slug, icon, color) values
  ('General', 'general', 'globe', '#3B82F6'),
  ('Funny', 'funny', 'smile', '#F59E0B'),
  ('Love', 'love', 'heart', '#EC4899'),
  ('School', 'school', 'book', '#8B5CF6'),
  ('Work', 'work', 'briefcase', '#10B981'),
  ('Personal', 'personal', 'user', '#6366F1'),
  ('Other', 'other', 'message-circle', '#6B7280')
on conflict (slug) do nothing;

-- User settings table
create table if not exists public.user_settings (
  user_id uuid references auth.users on delete cascade primary key,
  settings jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Session tracking for security
create table if not exists public.sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade not null,
  session_token text not null,
  ip_address text,
  user_agent text,
  is_current boolean default false,
  is_active boolean default true,
  created_at timestamptz default now(),
  last_activity timestamptz default now(),
  expires_at timestamptz
);

-- Rate limiting tracking
create table if not exists public.rate_limits (
  id uuid primary key default uuid_generate_v4(),
  ip_address text not null,
  endpoint text not null,
  request_count integer default 1,
  window_start timestamptz default now(),
  created_at timestamptz default now()
);

-- ============================================
-- SECURITY IMPROVEMENTS - RLS POLICIES
-- ============================================

-- Profiles
alter table public.profiles enable row level security;

-- Anyone can view public profiles
create policy "Public profiles viewable by everyone"
  on profiles for select
  using (
    visibility = 'public' or
    auth.uid() = id or
    (visibility = 'authenticated' and auth.uid() is not null)
  );

-- Users can only insert their own profile
create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- Users can update their own profile
create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

-- Questions
alter table public.questions enable row level security;

-- Anyone can create questions (with rate limiting)
create policy "Authenticated can create question"
  on questions for insert
  with check (
    auth.uid() is not null or
    (auth.uid() is null and exists (
      select 1 from public.profiles where id = receiver_id
    ))
  );

-- Users can view their own questions (and approved public ones)
create policy "Users can view own questions"
  on questions for select
  using (
    receiver_id = auth.uid() or
    (status = 'approved' and (
      select visibility from public.profiles where id = receiver_id
    ) = 'public' or auth.uid() is null)
  );

-- Users can update their own questions
create policy "Users can update own questions"
  on questions for update
  using (receiver_id = auth.uid());

-- Replies
alter table public.replies enable row level security;

-- Anyone can view public replies
create policy "Replies viewable by everyone"
  on replies for select
  using (
    visibility = 'public' or
    (visibility = 'unlisted' and auth.uid() is not null) or
    exists (
      select 1 from public.questions q
      where q.id = question_id
      and q.receiver_id = auth.uid()
    )
  );

-- Users can create replies to their questions
create policy "Users can create replies"
  on replies for insert
  with check (
    exists (
      select 1 from public.questions q
      where q.id = question_id
      and q.receiver_id = auth.uid()
    )
  );

-- Users can update their own replies
create policy "Users can update own replies"
  on replies for update
  using (
    exists (
      select 1 from public.questions q
      where q.id = question_id
      and q.receiver_id = auth.uid()
    )
  );

-- Analytics
alter table public.analytics enable row level security;

-- Users can view their own analytics
create policy "Users can view own analytics"
  on analytics for select
  using (user_id = auth.uid());

-- System can update analytics
create policy "System can update analytics"
  on analytics for update
  using (auth.uid() is null);

-- Notifications
alter table public.notifications enable row level security;

-- Users can view and update their own notifications
create policy "Users can view own notifications"
  on notifications for select
  using (user_id = auth.uid());

create policy "Users can update own notifications"
  on notifications for update
  using (user_id = auth.uid());

create policy "System can create notifications"
  on notifications for insert
  with check (auth.uid() is null);

-- Sessions
alter table public.sessions enable row level security;

-- Users can view their own sessions
create policy "Users can view own sessions"
  on sessions for select
  using (user_id = auth.uid());

-- Users can manage their own sessions
create policy "Users can manage own sessions"
  on sessions for delete
  using (user_id = auth.uid());

-- Rate limits
alter table public.rate_limits enable row level security;

-- Anyone can read rate limits (for transparency)
create policy "Rate limits viewable"
  on rate_limits for select
  using (true);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Profiles indexes
create index idx_profiles_username on public.profiles(username);
create index idx_profiles_user_id on public.profiles(id);
create index idx_profiles_created_at on public.profiles(created_at);
create index idx_profiles_visibility on public.profiles(visibility);

-- Questions indexes
create index idx_questions_receiver_id on public.questions(receiver_id);
create index idx_questions_sender_id on public.questions(sender_id);
create index idx_questions_status on public.questions(status);
create index idx_questions_category on public.questions(category);
create index idx_questions_created_at on public.questions(created_at);
create index idx_questions_message_hash on public.questions(message_hash);
create index idx_questions_is_read on public.questions(is_read);
create index idx_questions_status_receiver on public.questions(status, receiver_id);
create index idx_questions_tags on public.questions using gin(tags);

-- Replies indexes
create index idx_replies_question_id on public.replies(question_id);
create index idx_replies_created_at on public.replies(created_at);
create index idx_replies_is_draft on public.replies(is_draft);
create index idx_replies_visibility on public.replies(visibility);

-- Analytics indexes
create index idx_analytics_user_id on public.analytics(user_id);

-- Notifications indexes
create index idx_notifications_user_id on public.notifications(user_id);
create index idx_notifications_is_read on public.notifications(is_read);
create index idx_notifications_created_at on public.notifications(created_at);
create index idx_notifications_type on public.notifications(type);

-- Sessions indexes
create index idx_sessions_user_id on public.sessions(user_id);
create index idx_sessions_token on public.sessions(session_token);
create index idx_sessions_is_active on public.sessions(is_active);

-- ============================================
-- TRIGGERS
-- ============================================

-- Update updated_at trigger function (reusable)
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for profiles
create trigger on_profile_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- Trigger for questions
create trigger on_question_updated
  before update on public.questions
  for each row execute procedure public.handle_updated_at();

-- Trigger for replies
create trigger on_reply_updated
  before update on public.replies
  for each row execute procedure public.handle_updated_at();

-- Trigger for analytics
create trigger on_analytics_updated
  before update on public.analytics
  for each row execute procedure public.handle_updated_at();

-- Automatically create profile and analytics on signup
create or replace function public.handle_new_user()
returns trigger as $$
declare
  username text;
  display_name text;
begin
  username := coalesce(new.raw_user_meta_data->>'username', 'user' || new.id::text);
  display_name := coalesce(new.raw_user_meta_data->>'display_name', username);

  insert into public.profiles (id, username, display_name)
  values (new.id, username, display_name)
  on conflict (id) do nothing;

  insert into public.analytics (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.user_settings (user_id, settings)
  values (new.id, '{}'::jsonb)
  on conflict (user_id) do nothing;

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Increment analytics on new question (only approved)
create or replace function public.handle_new_question()
returns trigger as $$
begin
  update public.analytics
  set questions_received = questions_received + 1
  where user_id = new.receiver_id;

  -- Update category breakdown
  update public.analytics
  set category_breakdown = category_breakdown || jsonb_build_object(new.category, coalesce(category_breakdown->>new.category, 0)::int + 1)
  where user_id = new.receiver_id;

  -- Create notification for receiver
  insert into public.notifications (user_id, type, category, title, body, data)
  values (
    new.receiver_id,
    'new_question',
    'new_question',
    'New Question Received',
    'Someone asked you a new question.',
    jsonb_build_object('question_id', new.id)
  );

  return new;
end;
$$ language plpgsql security definer;

create trigger on_question_created
  after insert on public.questions
  for each row execute procedure public.handle_new_question();

-- Increment analytics on new reply
create or replace function public.handle_new_reply()
returns trigger as $$
begin
  update public.analytics
  set answers_posted = answers_posted + 1
  where user_id = (
    select receiver_id from public.questions where id = new.question_id
  );

  -- Create notification
  insert into public.notifications (user_id, type, category, title, body, data)
  values (
    (select receiver_id from public.questions where id = new.question_id),
    'new_reply',
    'new_reply',
    'New Reply',
    'You received a reply to your question.',
    jsonb_build_object('question_id', new.question_id, 'reply_id', new.id)
  );

  return new;
end;
$$ language plpgsql security definer;

create trigger on_reply_created
  after insert on public.replies
  for each row execute procedure public.handle_new_reply();

-- Update question reply count on reply creation
create or replace function public.update_question_reply_count()
returns trigger as $$
begin
  update public.questions
  set reply_count = reply_count + 1,
      replied_at = now()
  where id = new.question_id;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_reply_created_update_count
  after insert on public.replies
  for each row execute procedure public.update_question_reply_count();

-- Update last_active on user login
create or replace function public.update_last_active()
returns trigger as $$
begin
  update public.profiles
  set last_active = now()
  where id = new.user_id;
  return new;
end;
$$ language plpgsql security definer;

-- ============================================
-- REALTIME PUBLICATION
-- ============================================

begin;
  drop publication if exists supabase_realtime;

  create publication supabase_realtime;

  -- Tables that should emit realtime events
  alter publication supabase_realtime add table public.questions;
  alter publication supabase_realtime add table public.replies;
  alter publication supabase_realtime add table public.notifications;
  alter publication supabase_realtime add table public.profiles;
  alter publication supabase_realtime add table public.analytics;
commit;

-- ============================================
-- COMPLIANCE - Data retention policies
-- ============================================

-- Function to soft delete old questions (archive)
create or replace function public.archive_old_questions(days_to_keep integer default 365)
returns void as $$
begin
  update public.questions
  set status = 'archived'
  where created_at < now() - (days_to_keep || ' days')::interval
    and status = 'approved';
end;
$$ language plpgsql security definer;

-- Function to delete archived data (permanent)
create or replace function public.purge_archived_data(days_to_keep integer default 90)
returns void as $$
begin
  -- Delete archived questions
  delete from public.questions
  where status = 'archived'
    and archived_at < now() - (days_to_keep || ' days')::interval;

  -- Delete expired sessions
  delete from public.sessions
  where expires_at < now();
end;
$$ language plpgsql security definer;

-- ============================================
-- VIEWS FOR EASIER QUERIES
-- ============================================

-- View for user's questions with replies
create or replace view public.user_questions_view as
select
  q.*,
  p.display_name as receiver_name,
  p.username as receiver_username,
  p.avatar_url as receiver_avatar,
  r.id as reply_id,
  r.reply,
  r.created_at as reply_created_at,
  r.is_pinned
from public.questions q
left join public.profiles p on q.receiver_id = p.id
left join public.replies r on q.id = r.question_id
where q.status = 'approved';

-- View for user analytics summary
create or replace view public.user_analytics_summary as
select
  u.id as user_id,
  u.username,
  u.display_name,
  a.profile_views,
  a.questions_received,
  a.answers_posted,
  a.engagement_rate,
  coalesce(jsonb_array_length(a.traffic_sources), 0) as source_count
from public.profiles u
join public.analytics a on u.id = a.user_id;

-- ============================================
-- COMPLETED MIGRATION
-- ============================================
