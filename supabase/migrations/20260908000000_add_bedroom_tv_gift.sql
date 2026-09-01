insert into public.gifts (
  id,
  title,
  description,
  icon,
  paper_color,
  quota_value,
  quota_total,
  sort_order,
  is_active
)
values (
  'tv-quarto',
  'TV para o quarto',
  'Para maratonar nossas séries favoritas sem precisar sair do conforto da cama.',
  '📺',
  '#B9CED8',
  300,
  7,
  11,
  true
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  paper_color = excluded.paper_color,
  quota_value = excluded.quota_value,
  quota_total = excluded.quota_total,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;
