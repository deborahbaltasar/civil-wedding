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
  'controle-portao-estacionamento',
  'Cota exclusiva',
  'Essa cota é especial e única: ajude a comprar o segundo controle do portão do estacionamento, porque o João se recusa a pagar R$ 80 em um controle.',
  '🔑',
  '#E8E1F0',
  80,
  1,
  12,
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
