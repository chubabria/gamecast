-- GameCast — 004: ჩაწერის და პარტნიორობის მოთხოვნები საიტის ფორმიდან, და MSI მხარდამჭერად.
-- სტუმარი პირდაპირ ცხრილში ვერ წერს და ვერაფერს კითხულობს: მხოლოდ gc_send_request-ს იძახებს.
-- კითხულობს, ინიშნავს და შლის მხოლოდ ადმინი (public.my_rank() >= 2).
-- emailed_at-ს ავსებს ggi-ის workflow (gamecast-requests.yml), როცა მფლობელს მეილით აცნობებს.
begin;

create table public.gc_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('recording', 'partnership', 'other')),
  name text not null check (char_length(name) between 1 and 120),
  org text not null default '' check (char_length(org) <= 160),
  contact text not null check (char_length(contact) between 5 and 200),
  message text not null check (char_length(message) between 10 and 3000),
  done boolean not null default false,
  emailed_at timestamptz,
  created_at timestamptz not null default now()
);
create index gc_requests_created_idx on public.gc_requests (created_at desc);

alter table public.gc_requests enable row level security;
revoke all on public.gc_requests from public, anon, authenticated;
grant select, delete on public.gc_requests to authenticated;
grant update (done) on public.gc_requests to authenticated;
grant select, update on public.gc_requests to service_role;

create policy "gc requests: admin reads" on public.gc_requests for select to authenticated
  using (public.my_rank() >= 2);
create policy "gc requests: admin updates" on public.gc_requests for update to authenticated
  using (public.my_rank() >= 2) with check (public.my_rank() >= 2);
create policy "gc requests: admin deletes" on public.gc_requests for delete to authenticated
  using (public.my_rank() >= 2);

-- აბრუნებს: 'ok', 'invalid' (ველი აკლია ან ძალიან გრძელია), 'busy' (საათში 20-ზე მეტი მოთხოვნა).
create function public.gc_send_request(p_kind text, p_name text, p_org text, p_contact text, p_message text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  n text := btrim(coalesce(p_name, ''));
  o text := btrim(coalesce(p_org, ''));
  c text := btrim(coalesce(p_contact, ''));
  m text := btrim(coalesce(p_message, ''));
begin
  if coalesce(p_kind, '') not in ('recording', 'partnership', 'other')
     or char_length(n) not between 1 and 120 or char_length(o) > 160
     or c !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' or char_length(c) not between 5 and 200
     or char_length(m) not between 10 and 3000 then
    return 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtext('gc_send_request'));
  if (select count(*) from public.gc_requests r where r.created_at > now() - interval '1 hour') >= 20 then
    return 'busy';
  end if;
  insert into public.gc_requests (kind, name, org, contact, message) values (p_kind, n, o, c, m);
  return 'ok';
end $$;
revoke execute on function public.gc_send_request(text, text, text, text, text) from public;
grant execute on function public.gc_send_request(text, text, text, text, text) to anon, authenticated;

-- მხარდამჭერი: ადმინკაში უკვე ჩაწერილს არ ცვლის.
update public.gc_settings
   set data = data || '{"sponsor_name":"MSI","sponsor_logo":"https://gamecast.ge/img/msi.svg","sponsor_url":"https://www.msi.com/"}'::jsonb,
       updated_at = now()
 where id = 1 and coalesce(data->>'sponsor_logo', '') = '';

commit;
