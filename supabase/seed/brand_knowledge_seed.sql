insert into public.brand_knowledge (
  title,
  content,
  category,
  tags,
  risk_level,
  risk_flags,
  review_required,
  source_path,
  chunk_index,
  metadata
)
values
  (
    'BYT brand positioning',
    'Bep Yeu Thuong is positioned around healthy F&B, proactive health routines, community care, membership, ambassadors, sales collaborators, linked points, and brand alliances. The approved slogan is: An lanh - Uong sach - Song yeu thuong.',
    'positioning',
    array['byt', 'brand', 'positioning'],
    2,
    '{}',
    false,
    'AGENTS.md',
    1,
    '{"source":"agent_instruction"}'::jsonb
  ),
  (
    'Allowed health language',
    'Approved wording may say BYT supports healthy eating, clean drinking, better habits, nutrition intake, proactive health routines, and portion control when used correctly.',
    'compliance',
    array['health', 'allowed_language', 'byt'],
    7,
    array['health', 'nutrition'],
    true,
    'AGENTS.md',
    2,
    '{"source":"agent_instruction"}'::jsonb
  ),
  (
    'Forbidden health language',
    'Generated content must not claim to cure, treat, replace medicine, guarantee disease improvement, guarantee weight loss for everyone, be 100 percent effective, be better than medicine, or be doctor-recommended without approved evidence.',
    'compliance',
    array['health', 'forbidden_claims', 'byt'],
    9,
    array['health', 'factual'],
    true,
    'AGENTS.md',
    3,
    '{"source":"agent_instruction"}'::jsonb
  )
on conflict do nothing;
