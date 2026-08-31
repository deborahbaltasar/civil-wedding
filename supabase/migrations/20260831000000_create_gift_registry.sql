create extension if not exists pgcrypto;

create table if not exists public.gifts (
  id text primary key,
  title text not null,
  description text not null,
  icon text not null,
  paper_color text not null,
  quota_value integer not null check (quota_value > 0),
  quota_total integer not null check (quota_total > 0),
  quota_reserved integer not null default 0 check (quota_reserved >= 0 and quota_reserved <= quota_total),
  sort_order integer not null unique
);

create table if not exists public.gift_reservations (
  id uuid primary key default gen_random_uuid(),
  gift_id text not null references public.gifts(id) on update cascade on delete restrict,
  guest_name text not null check (char_length(trim(guest_name)) between 2 and 120),
  quantity integer not null check (quantity > 0),
  unit_value integer not null check (unit_value > 0),
  mode text not null check (mode in ('pix', 'reserve')),
  status text not null check (status in ('reserved', 'pix_pending', 'paid', 'cancelled')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists gift_reservations_gift_id_idx on public.gift_reservations(gift_id);
create index if not exists gift_reservations_created_at_idx on public.gift_reservations(created_at desc);

insert into public.gifts (id, title, description, icon, paper_color, quota_value, quota_total, sort_order)
values
  ('painel-sala', 'Painel da sala', 'Ajude a Deborah na missão quase impossível de esconder todos os fios da sala.', '🖼️', '#F3E3AD', 150, 5, 1),
  ('game-night', 'Game Night', 'Ajude a melhorar nosso repertório de jogos para as nossas famosas noites de Game Night.', '🎲', '#B9CED8', 70, 5, 2),
  ('sauna-deborah', 'Sauna da Deborah', 'Uma vaquinha para o aquecedor de água e para os dias de spa improvisado em casa.', '♨️', '#E4BBB6', 100, 7, 3),
  ('condominio-torre-2', 'Roubo do condomínio', 'Ajude a pagar o roubo do condomínio enquanto a torre 2 não fica pronta.', '🏢', '#C4CFB3', 250, 3, 4),
  ('casamento-religioso', 'Casamento religioso', 'Teremos? Será? Seja uma das primeiras pessoas a acreditar nesse próximo capítulo.', '⛪', '#E2B18C', 350, 10, 5),
  ('enxoval-hulk', 'Enxoval do Hulk', 'O Hulk percebeu que todo mundo está ganhando presente e também quer o dele.', '🐶', '#F3EBDD', 50, 5, 6),
  ('vale-faxina', 'Vale-faxina', 'Ajude estes dois bagunceiros a contratar uma faxina e encontrar o chão da casa novamente.', '🧹', '#C8D8DD', 200, 5, 7),
  ('kit-joao-resolve', 'Kit “João resolve”', 'Ferramentas para o João fingir que sabe consertar e montar tudo.', '🧰', '#E8D2CE', 80, 6, 8),
  ('delivery-emergencia', 'Delivery de emergência', 'Para os dias em que nenhum dos dois estiver disposto a cozinhar.', '🍕', '#D8DCC7', 100, 8, 9)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  paper_color = excluded.paper_color,
  quota_value = excluded.quota_value,
  quota_total = excluded.quota_total,
  sort_order = excluded.sort_order;

alter table public.gifts enable row level security;
alter table public.gift_reservations enable row level security;

revoke all on public.gifts from anon, authenticated;
revoke all on public.gift_reservations from anon, authenticated;
grant select on public.gifts to anon, authenticated;

drop policy if exists "Public gift quota totals are readable" on public.gifts;
create policy "Public gift quota totals are readable"
  on public.gifts
  for select
  to anon, authenticated
  using (true);

create or replace function public.reserve_gift(
  p_gift_id text,
  p_guest_name text,
  p_quantity integer,
  p_mode text
)
returns public.gifts
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_gift public.gifts;
begin
  if char_length(trim(coalesce(p_guest_name, ''))) < 2 then
    raise exception 'NOME_INVALIDO';
  end if;

  if p_quantity is null or p_quantity < 1 then
    raise exception 'QUANTIDADE_INVALIDA';
  end if;

  if p_mode not in ('pix', 'reserve') then
    raise exception 'MODO_INVALIDO';
  end if;

  select * into selected_gift
  from public.gifts
  where id = p_gift_id
  for update;

  if not found then
    raise exception 'PRESENTE_NAO_ENCONTRADO';
  end if;

  if selected_gift.quota_reserved + p_quantity > selected_gift.quota_total then
    raise exception 'QUOTAS_INSUFICIENTES';
  end if;

  update public.gifts
  set quota_reserved = quota_reserved + p_quantity
  where id = p_gift_id
  returning * into selected_gift;

  insert into public.gift_reservations (
    gift_id,
    guest_name,
    quantity,
    unit_value,
    mode,
    status
  ) values (
    selected_gift.id,
    trim(p_guest_name),
    p_quantity,
    selected_gift.quota_value,
    p_mode,
    case when p_mode = 'pix' then 'pix_pending' else 'reserved' end
  );

  return selected_gift;
end;
$$;

revoke all on function public.reserve_gift(text, text, integer, text) from public;
grant execute on function public.reserve_gift(text, text, integer, text) to anon, authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'gifts'
     ) then
    alter publication supabase_realtime add table public.gifts;
  end if;
end $$;
