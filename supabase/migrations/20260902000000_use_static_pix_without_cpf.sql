-- Permite gerar um QR Pix exclusivo sem cadastrar previamente o pagador.

alter table public.gift_reservations
  add column if not exists asaas_pix_qr_id text;

create unique index if not exists gift_reservations_asaas_pix_qr_id_idx
  on public.gift_reservations(asaas_pix_qr_id)
  where asaas_pix_qr_id is not null;

create or replace function public.confirm_static_pix_payment(
  p_reservation_id uuid,
  p_payment_id text,
  p_pix_qr_id text,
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
    or selected_reservation.asaas_pix_qr_id is distinct from p_pix_qr_id
    or (selected_reservation.quantity * selected_reservation.unit_value)::numeric <> p_amount then
    return false;
  end if;

  if selected_reservation.status = 'paid' then
    return selected_reservation.asaas_payment_id is not distinct from p_payment_id;
  end if;

  if selected_reservation.status <> 'pix_pending' then
    return false;
  end if;

  update public.gift_reservations
  set status = 'paid',
      paid_at = now(),
      asaas_payment_id = p_payment_id
  where id = selected_reservation.id;

  return true;
end;
$$;

revoke all on function public.confirm_static_pix_payment(uuid, text, text, numeric)
  from public, anon, authenticated;
grant execute on function public.confirm_static_pix_payment(uuid, text, text, numeric)
  to service_role;
