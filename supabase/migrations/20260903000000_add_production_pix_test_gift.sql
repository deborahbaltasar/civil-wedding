insert into public.gifts (
  id,
  title,
  description,
  icon,
  paper_color,
  quota_value,
  quota_total,
  sort_order
)
values (
  'teste-pix-producao',
  'Teste Pix',
  'Cota temporária de R$ 1 para validar o pagamento Pix em produção.',
  '🧪',
  '#E8E1F0',
  1,
  1,
  10
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  paper_color = excluded.paper_color,
  quota_value = excluded.quota_value,
  quota_total = excluded.quota_total,
  sort_order = excluded.sort_order;
