begin;

create table public.station_notes (
  id uuid primary key,
  owner_id uuid default auth.uid() references auth.users(id) on delete cascade,
  station text not null check (char_length(trim(station)) between 1 and 50),
  line text not null check (char_length(trim(line)) between 1 and 60),
  visited_on date not null,
  body text not null check (char_length(trim(body)) between 1 and 1200),
  created_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0)
);

create index station_notes_owner_date on public.station_notes(owner_id, visited_on desc, created_at desc, id);
alter table public.station_notes enable row level security;
revoke all on table public.station_notes from public, anon, authenticated;
grant select on public.station_notes to anon;
grant select, delete on public.station_notes to authenticated;
grant insert (id, station, line, visited_on, body) on public.station_notes to authenticated;
grant update (station, line, visited_on, body, version) on public.station_notes to authenticated;

create policy "Read sample visits" on public.station_notes for select to anon, authenticated using (owner_id is null);
create policy "Read own visits" on public.station_notes for select to authenticated using (owner_id = (select auth.uid()));
create policy "Add own visits" on public.station_notes for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Edit own visits" on public.station_notes for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Remove own visits" on public.station_notes for delete to authenticated using (owner_id = (select auth.uid()));

insert into public.station_notes (id, owner_id, station, line, visited_on, body) values
  ('c9e18612-f684-4c5b-9678-593b006efcc4', null, '정동진역', '영동선', '2026-03-14', '플랫폼 끝에서 바다가 보였다. 다음에는 아침 기차를 타고 창가 자리에 앉아 보고 싶다.'),
  ('e2f0975b-1edd-4253-b1c9-b145c97b06fb', null, '군산역', '장항선', '2026-03-08', '개찰구를 지나자 여행이 시작된 기분이었다. 돌아오는 길에 기억할 수 있도록 노선과 방문일을 적었다.'),
  ('8b6b9352-5ba2-41b4-9367-4290df2db172', null, '서울역', '경부선', '2026-03-01', '출발 안내판 아래에서 첫 기록을 남겼다. 붉은 벽돌 역사와 지금의 승강장을 차례로 걸었다.');

commit;
