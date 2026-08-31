delete from public.gift_reservations
where gift_id = 'teste-pix-producao'
  and mode = 'reserve'
  and status = 'reserved';

update public.gifts
set quota_reserved = 0
where id = 'teste-pix-producao';
