create table if not exists public.easter_egg_visitors (
  id uuid primary key,
  secret_hash text not null,
  visitor_code text not null unique,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  completed_all_at timestamptz
);

create table if not exists public.easter_egg_unlocks (
  visitor_id uuid not null references public.easter_egg_visitors(id) on delete cascade,
  reward_id text not null check (
    reward_id in (
      'contemplative',
      'theme-tester',
      'twilight',
      'desktop',
      'fast-deploy',
      'adventures',
      'balloons',
      'listener',
      'generous-friend'
    )
  ),
  reward_code text not null unique,
  unlocked_at timestamptz not null default now(),
  primary key (visitor_id, reward_id)
);

create index if not exists easter_egg_unlocks_unlocked_at_idx
  on public.easter_egg_unlocks(unlocked_at desc);

alter table public.easter_egg_visitors enable row level security;
alter table public.easter_egg_unlocks enable row level security;

revoke all on public.easter_egg_visitors from anon, authenticated;
revoke all on public.easter_egg_unlocks from anon, authenticated;

create or replace function public.register_wedding_reward(
  p_visitor_id uuid,
  p_visitor_secret text,
  p_reward_id text
)
returns table(
  visitor_code text,
  reward_code text,
  easter_eggs_found integer,
  completed_all boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_visitor public.easter_egg_visitors;
  selected_unlock public.easter_egg_unlocks;
  calculated_secret_hash text;
  generated_visitor_code text;
  generated_reward_code text;
  found_count integer;
begin
  if p_visitor_id is null
    or p_visitor_secret !~ '^[a-f0-9]{64}$' then
    raise exception 'VISITANTE_INVALIDO';
  end if;

  if p_reward_id not in (
    'contemplative',
    'theme-tester',
    'twilight',
    'desktop',
    'fast-deploy',
    'adventures',
    'balloons',
    'listener',
    'generous-friend'
  ) then
    raise exception 'RECOMPENSA_INVALIDA';
  end if;

  calculated_secret_hash := encode(
    sha256(convert_to(p_visitor_secret, 'UTF8')),
    'hex'
  );

  perform pg_advisory_xact_lock(hashtextextended(p_visitor_id::text, 0));

  select * into selected_visitor
  from public.easter_egg_visitors
  where id = p_visitor_id
  for update;

  if found then
    if selected_visitor.secret_hash <> calculated_secret_hash then
      raise exception 'VISITANTE_INVALIDO';
    end if;

    update public.easter_egg_visitors
    set last_seen_at = now()
    where id = p_visitor_id
    returning * into selected_visitor;
  else
    loop
      generated_visitor_code := 'VIS-' || upper(
        encode(extensions.gen_random_bytes(3), 'hex')
      );

      begin
        insert into public.easter_egg_visitors (
          id,
          secret_hash,
          visitor_code
        ) values (
          p_visitor_id,
          calculated_secret_hash,
          generated_visitor_code
        )
        returning * into selected_visitor;
        exit;
      exception when unique_violation then
        -- A short public code collided; generate another one.
      end;
    end loop;
  end if;

  select * into selected_unlock
  from public.easter_egg_unlocks
  where visitor_id = p_visitor_id
    and reward_id = p_reward_id;

  if not found then
    loop
      generated_reward_code := 'DJ-' || upper(
        encode(extensions.gen_random_bytes(4), 'hex')
      );

      begin
        insert into public.easter_egg_unlocks (
          visitor_id,
          reward_id,
          reward_code
        ) values (
          p_visitor_id,
          p_reward_id,
          generated_reward_code
        )
        returning * into selected_unlock;
        exit;
      exception when unique_violation then
        -- Reward codes are unique even across different visitors.
      end;
    end loop;
  end if;

  select count(*)::integer into found_count
  from public.easter_egg_unlocks
  where visitor_id = p_visitor_id
    and reward_id <> 'generous-friend';

  if found_count = 8 and selected_visitor.completed_all_at is null then
    update public.easter_egg_visitors
    set completed_all_at = now()
    where id = p_visitor_id
    returning * into selected_visitor;
  end if;

  return query
  select
    selected_visitor.visitor_code,
    selected_unlock.reward_code,
    found_count,
    selected_visitor.completed_all_at is not null;
end;
$$;

revoke all on function public.register_wedding_reward(uuid, text, text) from public;
grant execute on function public.register_wedding_reward(uuid, text, text)
  to anon, authenticated;

create or replace view public.easter_egg_visitor_progress
with (security_invoker = true)
as
select
  visitors.visitor_code,
  visitors.created_at as first_seen_at,
  visitors.last_seen_at,
  count(unlocks.reward_id) filter (
    where unlocks.reward_id <> 'generous-friend'
  )::integer as easter_eggs_found,
  visitors.completed_all_at is not null as completed_all,
  visitors.completed_all_at,
  coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', unlocks.reward_id,
        'nome', case unlocks.reward_id
          when 'contemplative' then 'Visitante Contemplativo'
          when 'theme-tester' then 'Fiscal de Tema'
          when 'twilight' then 'Criatura do Crepúsculo'
          when 'desktop' then 'Convidado de Tela Grande'
          when 'fast-deploy' then 'Mais Rápido que o Deploy'
          when 'adventures' then 'Fiscal das Aventuras'
          when 'balloons' then 'Inimigo dos Balões'
          when 'listener' then 'Ouvinte de Carteirinha'
          when 'generous-friend' then 'Amigo(a) Rico(a)'
        end,
        'tipo', case
          when unlocks.reward_id = 'generous-friend' then 'conquista'
          else 'easter egg'
        end,
        'codigo', unlocks.reward_code,
        'encontrado_em', unlocks.unlocked_at
      ) order by unlocks.unlocked_at
    ) filter (where unlocks.reward_id is not null),
    '[]'::jsonb
  ) as rewards
from public.easter_egg_visitors as visitors
left join public.easter_egg_unlocks as unlocks
  on unlocks.visitor_id = visitors.id
group by visitors.id;

revoke all on public.easter_egg_visitor_progress from anon, authenticated;
grant select on public.easter_egg_visitor_progress to service_role;

comment on view public.easter_egg_visitor_progress is
  'Private report: one anonymous browser per row, with every unlocked reward and completion status.';
