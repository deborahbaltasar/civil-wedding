create or replace function public.create_manual_gift_reservation(
  p_gift_id text,
  p_guest_name text,
  p_quantity integer
)
returns table(checkout_token uuid)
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
  where id = selected_gift.id;

  insert into public.gift_reservations (
    gift_id, guest_name, quantity, unit_value, mode, status
  ) values (
    selected_gift.id, trim(p_guest_name), p_quantity,
    selected_gift.quota_value, 'reserve', 'reserved'
  )
  returning * into new_reservation;

  return query select new_reservation.public_token;
end;
$$;

create or replace function public.cancel_manual_gift_reservation(
  p_public_token uuid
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
  where public_token = p_public_token
  for update;

  if not found
    or selected_reservation.mode <> 'reserve'
    or selected_reservation.status <> 'reserved' then
    return false;
  end if;

  update public.gifts
  set quota_reserved = greatest(0, quota_reserved - selected_reservation.quantity)
  where id = selected_reservation.gift_id;

  update public.gift_reservations
  set status = 'cancelled', cancelled_at = now()
  where id = selected_reservation.id;

  return true;
end;
$$;

revoke all on function public.create_manual_gift_reservation(text, text, integer) from public;
revoke all on function public.cancel_manual_gift_reservation(uuid) from public;
grant execute on function public.create_manual_gift_reservation(text, text, integer) to anon, authenticated;
grant execute on function public.cancel_manual_gift_reservation(uuid) to anon, authenticated;
