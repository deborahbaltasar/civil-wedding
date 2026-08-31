begin;

delete from public.gift_reservations;
update public.gifts set quota_reserved = 0;

commit;
