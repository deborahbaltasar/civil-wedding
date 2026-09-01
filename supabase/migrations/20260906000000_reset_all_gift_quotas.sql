-- Reinicia a disponibilidade sem apagar o histórico de pagamentos confirmados.
update public.gift_reservations
set status = 'cancelled',
    cancelled_at = now()
where status in ('reserved', 'pix_pending');

update public.gifts
set quota_reserved = 0;
