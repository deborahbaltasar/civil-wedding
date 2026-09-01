alter table public.gifts
  add column if not exists is_active boolean not null default true;

update public.gifts
set is_active = false
where id = 'teste-pix-producao';

drop policy if exists "Public gift quota totals are readable" on public.gifts;
create policy "Public gift quota totals are readable"
  on public.gifts
  for select
  to anon, authenticated
  using (is_active);

create or replace function public.prevent_inactive_gift_reservation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.gifts
    where id = new.gift_id
      and is_active
  ) then
    raise exception 'PRESENTE_NAO_ENCONTRADO';
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_inactive_gift_reservation
  on public.gift_reservations;
create trigger prevent_inactive_gift_reservation
before insert on public.gift_reservations
for each row execute function public.prevent_inactive_gift_reservation();
