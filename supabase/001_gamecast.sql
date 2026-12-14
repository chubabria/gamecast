-- GameCast — 001: ეპიზოდები, სტუმრები, საიტის პარამეტრები და ფოტოების კალათა.
-- ცხოვრობს ggi-ის Supabase პროექტში (ცხრილები gc_ თავსართით). ადმინკაში წერა შეუძლია მხოლოდ
-- ggi-ის ადმინს და სუპერ ადმინს (public.my_rank() >= 2). კითხულობს ყველა.
-- გაშვება: Supabase → SQL Editor → ჩასვი მთლიანად → Run. ეშვება ერთხელ.

-- ── საიტის პარამეტრები (ერთი ჩანაწერი) ───────────────────────────────────
create table public.gc_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
insert into public.gc_settings (id, data) values (1, '{}') on conflict (id) do nothing;

-- ── ეპიზოდები ─────────────────────────────────────────────────────────────
create table public.gc_episodes (
  id uuid primary key default gen_random_uuid(),
  number integer,
  title text not null check (char_length(title) between 1 and 200),
  category text not null default 'interview' check (category in ('interview', 'chubometer', 'industry')),
  guest text not null default '',
  duration text not null default '',
  description text not null default '',
  thumbnail text not null default '',
  youtube_url text not null default '',
  spotify_url text not null default '',
  game_name text not null default '',
  score numeric(3, 1) check (score is null or score between 0 and 10),
  published_at date not null default current_date,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index gc_episodes_order_idx on public.gc_episodes (published_at desc, number desc);

-- ── სტუმრები ──────────────────────────────────────────────────────────────
create table public.gc_guests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  role text not null default '',
  photo text not null default '',
  link text not null default '',
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

-- ── წესები ────────────────────────────────────────────────────────────────
alter table public.gc_settings enable row level security;
alter table public.gc_episodes enable row level security;
alter table public.gc_guests enable row level security;

create policy "gc settings: all read" on public.gc_settings for select using (true);
create policy "gc settings: admin writes" on public.gc_settings for update to authenticated
  using (public.my_rank() >= 2) with check (public.my_rank() >= 2);

create policy "gc episodes: read published" on public.gc_episodes for select
  using (published or public.my_rank() >= 2);
create policy "gc episodes: admin inserts" on public.gc_episodes for insert to authenticated
  with check (public.my_rank() >= 2);
create policy "gc episodes: admin updates" on public.gc_episodes for update to authenticated
  using (public.my_rank() >= 2) with check (public.my_rank() >= 2);
create policy "gc episodes: admin deletes" on public.gc_episodes for delete to authenticated
  using (public.my_rank() >= 2);

create policy "gc guests: all read" on public.gc_guests for select using (true);
create policy "gc guests: admin inserts" on public.gc_guests for insert to authenticated
  with check (public.my_rank() >= 2);
create policy "gc guests: admin updates" on public.gc_guests for update to authenticated
  using (public.my_rank() >= 2) with check (public.my_rank() >= 2);
create policy "gc guests: admin deletes" on public.gc_guests for delete to authenticated
  using (public.my_rank() >= 2);

grant select on public.gc_settings, public.gc_episodes, public.gc_guests to anon, authenticated;
grant update on public.gc_settings to authenticated;
grant insert, update, delete on public.gc_episodes, public.gc_guests to authenticated;

-- ── ფოტოების კალათა ──────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gamecast', 'gamecast', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "gamecast media: admin uploads" on storage.objects for insert to authenticated
  with check (bucket_id = 'gamecast' and public.my_rank() >= 2);
create policy "gamecast media: admin reads" on storage.objects for select to authenticated
  using (bucket_id = 'gamecast' and public.my_rank() >= 2);
create policy "gamecast media: admin deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'gamecast' and public.my_rank() >= 2);
