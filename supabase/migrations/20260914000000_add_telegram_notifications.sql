create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

create table if not exists public.telegram_notification_security (
  singleton boolean primary key default true check (singleton),
  webhook_secret text not null default encode(extensions.gen_random_bytes(32), 'hex'),
  created_at timestamptz not null default now()
);

insert into public.telegram_notification_security (singleton)
values (true)
on conflict (singleton) do nothing;

create table if not exists public.telegram_notification_settings (
  singleton boolean primary key default true check (singleton),
  chat_id bigint not null unique,
  paired_at timestamptz not null default now()
);

create table if not exists public.telegram_notification_events (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  kind text not null check (
    kind in ('gift_reserved', 'gift_paid', 'reward_unlocked')
  ),
  payload jsonb not null,
  status text not null default 'pending' check (
    status in ('pending', 'processing', 'sent', 'failed')
  ),
  attempts integer not null default 0 check (attempts >= 0),
  processing_started_at timestamptz,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  last_error text
);

create index if not exists telegram_notification_events_pending_idx
  on public.telegram_notification_events(created_at)
  where status in ('pending', 'failed', 'processing');

alter table public.telegram_notification_security enable row level security;
alter table public.telegram_notification_settings enable row level security;
alter table public.telegram_notification_events enable row level security;

revoke all on public.telegram_notification_security from anon, authenticated;
revoke all on public.telegram_notification_settings from anon, authenticated;
revoke all on public.telegram_notification_events from anon, authenticated;

create or replace function public.enqueue_gift_telegram_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_gift public.gifts;
  notification_kind text;
begin
  if tg_op = 'INSERT' and new.status = 'reserved' then
    notification_kind := 'gift_reserved';
  elsif tg_op = 'UPDATE'
    and old.status is distinct from 'paid'
    and new.status = 'paid' then
    notification_kind := 'gift_paid';
  else
    return new;
  end if;

  select * into selected_gift
  from public.gifts
  where id = new.gift_id;

  insert into public.telegram_notification_events (
    event_key,
    kind,
    payload
  ) values (
    'gift:' || new.id::text || ':' || notification_kind,
    notification_kind,
    jsonb_build_object(
      'reservationId', new.id,
      'guestName', new.guest_name,
      'giftId', new.gift_id,
      'giftTitle', selected_gift.title,
      'quantity', new.quantity,
      'unitValue', new.unit_value,
      'totalValue', new.quantity * new.unit_value,
      'mode', new.mode,
      'createdAt', new.created_at,
      'paidAt', new.paid_at
    )
  )
  on conflict (event_key) do nothing;

  return new;
end;
$$;

drop trigger if exists enqueue_gift_telegram_notification
  on public.gift_reservations;
create trigger enqueue_gift_telegram_notification
after insert or update of status on public.gift_reservations
for each row execute function public.enqueue_gift_telegram_notification();

create or replace function public.enqueue_reward_telegram_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_visitor public.easter_egg_visitors;
  reward_title text;
  found_count integer;
begin
  select * into selected_visitor
  from public.easter_egg_visitors
  where id = new.visitor_id;

  reward_title := case new.reward_id
    when 'contemplative' then 'Visitante Contemplativo'
    when 'theme-tester' then 'Fiscal de Tema'
    when 'twilight' then 'Criatura do Crepúsculo'
    when 'desktop' then 'Convidado de Tela Grande'
    when 'fast-deploy' then 'Mais Rápido que o Deploy'
    when 'adventures' then 'Fiscal das Aventuras'
    when 'balloons' then 'Inimigo dos Balões'
    when 'listener' then 'Ouvinte de Carteirinha'
    when 'generous-friend' then 'Amigo(a) Rico(a)'
  end;

  select count(*)::integer into found_count
  from public.easter_egg_unlocks
  where visitor_id = new.visitor_id
    and reward_id <> 'generous-friend';

  insert into public.telegram_notification_events (
    event_key,
    kind,
    payload
  ) values (
    'reward:' || new.visitor_id::text || ':' || new.reward_id,
    'reward_unlocked',
    jsonb_build_object(
      'visitorCode', selected_visitor.visitor_code,
      'rewardId', new.reward_id,
      'rewardTitle', reward_title,
      'rewardCode', new.reward_code,
      'easterEggsFound', found_count,
      'completedAll', found_count = 8,
      'isEasterEgg', new.reward_id <> 'generous-friend',
      'unlockedAt', new.unlocked_at
    )
  )
  on conflict (event_key) do nothing;

  return new;
end;
$$;

drop trigger if exists enqueue_reward_telegram_notification
  on public.easter_egg_unlocks;
create trigger enqueue_reward_telegram_notification
after insert on public.easter_egg_unlocks
for each row execute function public.enqueue_reward_telegram_notification();

create or replace function public.claim_telegram_notification(
  p_event_id uuid
)
returns table(event_kind text, event_payload jsonb)
language plpgsql
security definer
set search_path = ''
as $$
begin
  return query
  update public.telegram_notification_events
  set status = 'processing',
      attempts = attempts + 1,
      processing_started_at = now(),
      last_error = null
  where id = p_event_id
    and attempts < 5
    and (
      status in ('pending', 'failed')
      or (
        status = 'processing'
        and processing_started_at < now() - interval '2 minutes'
      )
    )
  returning kind, payload;
end;
$$;

revoke all on function public.claim_telegram_notification(uuid)
  from public, anon, authenticated;
grant execute on function public.claim_telegram_notification(uuid)
  to service_role;

create or replace function public.dispatch_telegram_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  internal_secret text;
begin
  select webhook_secret into internal_secret
  from public.telegram_notification_security
  where singleton;

  perform net.http_post(
    url := 'https://hxqpqrzxratdzkcbuhry.supabase.co/functions/v1/telegram-notifications',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-telegram-notification-secret', internal_secret
    ),
    body := jsonb_build_object('eventId', new.id),
    timeout_milliseconds := 5000
  );

  return new;
end;
$$;

drop trigger if exists dispatch_telegram_notification
  on public.telegram_notification_events;
create trigger dispatch_telegram_notification
after insert on public.telegram_notification_events
for each row execute function public.dispatch_telegram_notification();

do $$
declare
  existing_job_id bigint;
begin
  select jobid into existing_job_id
  from cron.job
  where jobname = 'retry-telegram-notifications';

  if existing_job_id is not null then
    perform cron.unschedule(existing_job_id);
  end if;

  perform cron.schedule(
    'retry-telegram-notifications',
    '* * * * *',
    $job$
      select net.http_post(
        url := 'https://hxqpqrzxratdzkcbuhry.supabase.co/functions/v1/telegram-notifications',
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'x-telegram-notification-secret', (
            select webhook_secret
            from public.telegram_notification_security
            where singleton
          )
        ),
        body := '{"action":"drain"}'::jsonb,
        timeout_milliseconds := 5000
      );
    $job$
  );
end;
$$;

comment on table public.telegram_notification_events is
  'Private idempotent outbox for wedding gift and easter egg Telegram alerts.';
