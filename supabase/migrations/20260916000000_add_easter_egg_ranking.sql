create or replace function public.get_easter_egg_ranking()
returns table(
  rank_position bigint,
  visitor_code text,
  easter_eggs_found integer,
  reached_at timestamptz,
  completed_all boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  with progress as (
    select
      visitors.id,
      visitors.visitor_code,
      count(distinct unlocks.reward_id) filter (
        where unlocks.reward_id <> 'generous-friend'
      )::integer as easter_eggs_found,
      max(unlocks.unlocked_at) filter (
        where unlocks.reward_id <> 'generous-friend'
      ) as reached_at
    from public.easter_egg_visitors as visitors
    left join public.easter_egg_unlocks as unlocks
      on unlocks.visitor_id = visitors.id
    group by visitors.id, visitors.visitor_code
  ),
  ranked as (
    select
      row_number() over (
        order by
          progress.easter_eggs_found desc,
          progress.reached_at asc nulls last,
          progress.visitor_code
      ) as rank_position,
      progress.visitor_code,
      progress.easter_eggs_found,
      progress.reached_at,
      progress.easter_eggs_found = 8 as completed_all
    from progress
    where progress.easter_eggs_found > 0
  )
  select
    ranked.rank_position,
    ranked.visitor_code,
    ranked.easter_eggs_found,
    ranked.reached_at,
    ranked.completed_all
  from ranked
  order by ranked.rank_position;
$$;

revoke all on function public.get_easter_egg_ranking()
  from public;
grant execute on function public.get_easter_egg_ranking()
  to anon, authenticated;

comment on function public.get_easter_egg_ranking() is
  'Public anonymous easter egg leaderboard without visitor IDs, secrets, or reward codes.';
