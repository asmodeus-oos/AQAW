-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create profiles table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text,
  bio text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint username_length check (char_length(username) >= 3)
);

-- Create questions table
create table public.questions (
  id uuid primary key default uuid_generate_v4(),
  receiver_id uuid references public.profiles(id) on delete cascade not null,
  message text not null,
  is_read boolean default false,
  status text default 'pending', -- pending, approved, rejected
  category text,
  created_at timestamptz default now()
);

-- Create replies table
create table public.replies (
  id uuid primary key default uuid_generate_v4(),
  question_id uuid references public.questions(id) on delete cascade not null unique,
  reply text not null,
  created_at timestamptz default now()
);

-- Create analytics table
create table public.analytics (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  profile_views integer default 0,
  questions_received integer default 0,
  answers_posted integer default 0
);

-- Create notifications table
create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null, -- 'new_question', 'new_reply', 'system'
  payload jsonb default '{}'::jsonb,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- Set up Row Level Security (RLS)

-- Profiles
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Questions
alter table public.questions enable row level security;

create policy "Anyone can insert a question."
  on questions for insert
  with check ( true );

create policy "Users can view their own received questions."
  on questions for select
  using ( auth.uid() = receiver_id );

create policy "Users can update their own received questions."
  on questions for update
  using ( auth.uid() = receiver_id );

-- Replies
alter table public.replies enable row level security;

create policy "Anyone can view replies."
  on replies for select
  using ( true );

create policy "Users can insert replies to their questions."
  on replies for insert
  with check (
    exists (
      select 1 from public.questions
      where questions.id = question_id
      and questions.receiver_id = auth.uid()
    )
  );

-- Analytics
alter table public.analytics enable row level security;

create policy "Users can view their own analytics."
  on analytics for select
  using ( auth.uid() = user_id );

-- Notifications
alter table public.notifications enable row level security;

create policy "Users can view their own notifications."
  on notifications for select
  using ( auth.uid() = user_id );

create policy "Users can update their own notifications."
  on notifications for update
  using ( auth.uid() = user_id );

-- Triggers & Functions

-- Automatically create profile and analytics on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name)
  values (new.id, new.raw_user_meta_data->>'username', new.raw_user_meta_data->>'display_name');

  insert into public.analytics (user_id)
  values (new.id);

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Update updated_at on profile change
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_profile_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- Increment analytics on new question
create or replace function public.handle_new_question()
returns trigger as $$
begin
  update public.analytics
  set questions_received = questions_received + 1
  where user_id = new.receiver_id;

  insert into public.notifications (user_id, type, payload)
  values (new.receiver_id, 'new_question', jsonb_build_object('question_id', new.id));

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

  return new;
end;
$$ language plpgsql security definer;

create trigger on_reply_created
  after insert on public.replies
  for each row execute procedure public.handle_new_reply();

-- Realtime configuration
begin;
  -- drop the publication if it exists
  drop publication if exists supabase_realtime;

  -- create the publication
  create publication supabase_realtime;
commit;

alter publication supabase_realtime add table public.questions;
alter publication supabase_realtime add table public.replies;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.analytics;
alter publication supabase_realtime add table public.profiles;
