-- Run this in Supabase > SQL Editor

create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  slug text not null unique,
  title text not null default 'Untitled proposal',
  sections jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  your_name text not null default '',
  partner_name text not null default '',
  your_dob date,
  partner_dob date,
  met_place text not null default '',
  met_date date,
  anniversary_date date,
  anniversary_place text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals(id) on delete cascade,
  answer text not null check (answer in ('yes', 'later')),
  name text not null check (char_length(name) between 1 and 100),
  signature text check (signature is null or char_length(signature) < 300000),
  created_at timestamptz not null default now()
);

alter table public.proposals enable row level security;
alter table public.responses enable row level security;

-- Owners manage their own proposals
create policy "owner full access" on public.proposals
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Anyone with the link can read a published proposal
create policy "public read published" on public.proposals
  for select to anon, authenticated
  using (published = true);

-- Anyone can respond to a published proposal
create policy "anyone can respond" on public.responses
  for insert to anon, authenticated
  with check (exists (
    select 1 from public.proposals p where p.id = proposal_id and p.published = true
  ));

-- Only the proposal owner can read responses
create policy "owner reads responses" on public.responses
  for select to authenticated
  using (exists (
    select 1 from public.proposals p where p.id = proposal_id and p.user_id = auth.uid()
  ));
