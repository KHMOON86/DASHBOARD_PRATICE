-- pages table
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  parent_id uuid references public.pages (id) on delete cascade,
  title text not null default '제목 없음',
  icon text,
  cover text,
  cover_type text,
  blocks jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pages_user_id_parent_id_idx on public.pages (user_id, parent_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger pages_set_updated_at
  before update on public.pages
  for each row
  execute function public.set_updated_at();

alter table public.pages enable row level security;

create policy "pages_select_own"
  on public.pages for select
  to authenticated
  using (user_id = auth.uid());

create policy "pages_insert_own"
  on public.pages for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "pages_update_own"
  on public.pages for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "pages_delete_own"
  on public.pages for delete
  to authenticated
  using (user_id = auth.uid());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.pages (user_id, title, icon, cover_type, cover, blocks)
  values (
    new.id,
    '시작하기',
    '👋',
    'gradient',
    'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
    '[
      {"id": "b1", "type": "callout", "icon": "💡", "text": "워크스페이스에 오신 것을 환영합니다. 사이드바에서 페이지를 만들고 관리해 보세요."},
      {"id": "b2", "type": "heading2", "text": "시작하기"},
      {"id": "b3", "type": "paragraph", "text": "왼쪽에서 새 페이지를 추가하고, 각 페이지의 제목과 블록 내용은 저장됩니다."}
    ]'::jsonb
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.handle_new_user() from authenticated;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.pages to anon, authenticated;