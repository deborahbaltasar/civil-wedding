-- Complemento da migration da lista de presentes para cobranças Pix via Asaas.
-- A migration original (20260831000000) deve permanecer como já foi executada.

alter table public.gift_reservations
  add column if not exists public_token uuid not null default gen_random_uuid(),
  add column if not exists asaas_customer_id text,
  add column if not exists asaas_payment_id text,
  add column if not exists pix_copy_paste text,
  add column if not exists pix_qr_base64 text,
  add column if not exists pix_expires_at timestamptz,
  add column if not exists cancelled_at timestamptz;

create unique index if not exists gift_reservations_public_token_idx
  on public.gift_reservations(public_token);

create unique index if not exists gift_reservations_asaas_payment_id_idx
  on public.gift_reservations(asaas_payment_id)
  where asaas_payment_id is not null;

create index if not exists gift_reservations_pending_expiry_idx
  on public.gift_reservations(pix_expires_at)
  where status = 'pix_pending';

alter table public.gift_reservations
  drop constraint if exists gift_reservations_status_check;

alter table public.gift_reservations
  add constraint gift_reservations_status_check
  check (status in ('reserved', 'pix_pending', 'paid', 'cancelled', 'expired', 'failed', 'refunded'));

create table if not exists public.asaas_webhook_events (
  event_id text primary key,
  event_type text not null,
  payment_id text,
  received_at timestamptz not null default now()
);

alter table public.asaas_webhook_events enable row level security;
revoke all on public.asaas_webhook_events from anon, authenticated;

-- O fluxo Pix só pode ser iniciado pela Edge Function com service_role.
create or replace function public.create_pix_reservation(
  p_gift_id text,
  p_guest_name text,
  p_quantity integer
)
returns table(reservation_id uuid, checkout_token uuid, amount integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_gift public.gifts;
  new_reservation public.gift_reservations;
begin
  if char_length(trim(coalesce(p_guest_name, ''))) not between 2 and 120 then
    raise exception 'NOME_INVALIDO';
  end if;

  if p_quantity is null or p_quantity < 1 then
    raise exception 'QUANTIDADE_INVALIDA';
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
  where id = p_gift_id;

  insert into public.gift_reservations (
    gift_id, guest_name, quantity, unit_value, mode, status
  ) values (
    selected_gift.id, trim(p_guest_name), p_quantity,
    selected_gift.quota_value, 'pix', 'pix_pending'
  )
  returning * into new_reservation;

  return query select
    new_reservation.id,
    new_reservation.public_token,
    new_reservation.quantity * new_reservation.unit_value;
end;
$$;

create or replace function public.release_pix_reservation(
  p_reservation_id uuid,
  p_status text default 'failed'
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_reservation public.gift_reservations;
begin
  if p_status not in ('cancelled', 'expired', 'failed') then
    raise exception 'STATUS_INVALIDO';
  end if;

  select * into selected_reservation
  from public.gift_reservations
  where id = p_reservation_id
  for update;

  if not found or selected_reservation.status <> 'pix_pending' then
    return false;
  end if;

  update public.gifts
  set quota_reserved = greatest(0, quota_reserved - selected_reservation.quantity)
  where id = selected_reservation.gift_id;

  update public.gift_reservations
  set status = p_status, cancelled_at = now()
  where id = selected_reservation.id;

  return true;
end;
$$;

create or replace function public.confirm_pix_payment(
  p_reservation_id uuid,
  p_payment_id text,
  p_amount numeric
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_reservation public.gift_reservations;
begin
  select * into selected_reservation
  from public.gift_reservations
  where id = p_reservation_id
  for update;

  if not found
    or selected_reservation.asaas_payment_id is distinct from p_payment_id
    or (selected_reservation.quantity * selected_reservation.unit_value)::numeric <> p_amount then
    return false;
  end if;

  if selected_reservation.status = 'paid' then
    return true;
  end if;

  if selected_reservation.status <> 'pix_pending' then
    return false;
  end if;

  update public.gift_reservations
  set status = 'paid', paid_at = now()
  where id = selected_reservation.id;

  return true;
end;
$$;

revoke all on function public.create_pix_reservation(text, text, integer) from public, anon, authenticated;
revoke all on function public.release_pix_reservation(uuid, text) from public, anon, authenticated;
revoke all on function public.confirm_pix_payment(uuid, text, numeric) from public, anon, authenticated;
grant execute on function public.create_pix_reservation(text, text, integer) to service_role;
grant execute on function public.release_pix_reservation(uuid, text) to service_role;
grant execute on function public.confirm_pix_payment(uuid, text, numeric) to service_role;

-- A função pública anterior continua disponível apenas para reservas em dinheiro.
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

  if p_mode <> 'reserve' then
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
    gift_id, guest_name, quantity, unit_value, mode, status
  ) values (
    selected_gift.id, trim(p_guest_name), p_quantity,
    selected_gift.quota_value, 'reserve', 'reserved'
  );

  return selected_gift;
end;
$$;

revoke all on function public.reserve_gift(text, text, integer, text) from public;
grant execute on function public.reserve_gift(text, text, integer, text) to anon, authenticated;
