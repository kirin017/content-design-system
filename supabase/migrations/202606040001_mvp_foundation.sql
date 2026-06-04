create extension if not exists "uuid-ossp" with schema extensions;
create extension if not exists vector with schema extensions;

create table if not exists public.workflow_runs (
  id uuid primary key default extensions.uuid_generate_v4(),
  brand_id text not null default 'byt',
  platform text not null default 'facebook',
  content_type text,
  current_node text not null default 'writer_agent',
  status text not null default 'draft'
    check (status in ('draft', 'running', 'human_review', 'completed', 'failed', 'stopped')),
  approval_status text not null default 'pending'
    check (approval_status in ('pending', 'approved', 'rejected')),
  publish_status text not null default 'not_ready'
    check (publish_status in ('not_ready', 'ready', 'published', 'failed')),
  retry_counts jsonb not null default '{"writer_agent":0,"design_agent":0,"render_agent":0,"visual_qa_agent":0}'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sources (
  id uuid primary key default extensions.uuid_generate_v4(),
  name text not null,
  type text not null,
  url text,
  trust_score numeric(4,2) not null default 5
    check (trust_score >= 0 and trust_score <= 10),
  permission text not null default 'reference_only'
    check (permission in ('owned', 'licensed', 'partner_approved', 'reference_only', 'unknown')),
  crawl_frequency text not null default 'manual',
  status text not null default 'active'
    check (status in ('active', 'paused', 'blocked', 'archived')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.raw_contents (
  id uuid primary key default extensions.uuid_generate_v4(),
  source_id uuid references public.sources(id) on delete set null,
  title text,
  content text,
  image_urls jsonb not null default '[]'::jsonb,
  source_url text,
  permission text not null default 'reference_only'
    check (permission in ('owned', 'licensed', 'partner_approved', 'reference_only', 'unknown')),
  published_at timestamptz,
  collected_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'extracted', 'qualified', 'rejected', 'archived')),
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.extracted_insights (
  id uuid primary key default extensions.uuid_generate_v4(),
  raw_content_id uuid references public.raw_contents(id) on delete set null,
  topic text,
  audience text,
  pain_point text,
  framework text,
  summary text,
  relevance_score numeric(4,2) check (relevance_score is null or (relevance_score >= 0 and relevance_score <= 10)),
  novelty_score numeric(4,2) check (novelty_score is null or (novelty_score >= 0 and novelty_score <= 10)),
  brand_fit_score numeric(4,2) check (brand_fit_score is null or (brand_fit_score >= 0 and brand_fit_score <= 10)),
  risk_score numeric(4,2) check (risk_score is null or (risk_score >= 0 and risk_score <= 10)),
  risk_flags text[] not null default '{}',
  review_required boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.brand_knowledge (
  id uuid primary key default extensions.uuid_generate_v4(),
  title text not null,
  content text not null,
  category text not null default 'general',
  tags text[] not null default '{}',
  risk_level integer not null default 0
    check (risk_level >= 0 and risk_level <= 10),
  risk_flags text[] not null default '{}',
  review_required boolean not null default false,
  source_path text,
  chunk_index integer not null default 0,
  embedding vector(1536),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.generated_contents (
  id uuid primary key default extensions.uuid_generate_v4(),
  workflow_run_id uuid references public.workflow_runs(id) on delete set null,
  insight_id uuid references public.extracted_insights(id) on delete set null,
  brand_knowledge_ids uuid[] not null default '{}',
  headline text not null,
  body text not null,
  cta text,
  caption_markdown text,
  platform text not null,
  content_type text not null,
  language text not null default 'vi',
  risk_score numeric(4,2) not null default 0
    check (risk_score >= 0 and risk_score <= 10),
  risk_flags text[] not null default '{}',
  brand_score numeric(4,2) check (brand_score is null or (brand_score >= 0 and brand_score <= 10)),
  status text not null default 'draft'
    check (status in ('draft', 'brand_checked', 'revise', 'human_review', 'design_pending', 'rendered', 'qa_passed', 'approved', 'rejected')),
  approval_status text not null default 'pending'
    check (approval_status in ('pending', 'approved', 'rejected')),
  publish_status text not null default 'not_ready'
    check (publish_status in ('not_ready', 'ready', 'published', 'failed')),
  review_required boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.design_specs (
  id uuid primary key default extensions.uuid_generate_v4(),
  workflow_run_id uuid references public.workflow_runs(id) on delete set null,
  generated_content_id uuid references public.generated_contents(id) on delete cascade,
  spec jsonb not null,
  template text not null
    check (template in ('hero_post', 'listicle', 'quote', 'before_after', 'framework_diagram')),
  platform text not null,
  status text not null default 'pending_render'
    check (status in ('pending_render', 'rendered', 'invalid', 'retry_design', 'human_review')),
  retry_count integer not null default 0 check (retry_count >= 0),
  review_required boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.generated_assets (
  id uuid primary key default extensions.uuid_generate_v4(),
  workflow_run_id uuid references public.workflow_runs(id) on delete set null,
  design_spec_id uuid references public.design_specs(id) on delete cascade,
  storage_bucket text not null default 'generated-assets',
  storage_path text,
  image_url text,
  file_type text not null default 'png' check (file_type = 'png'),
  width integer not null default 1080 check (width = 1080),
  height integer not null default 1080 check (height = 1080),
  checksum text,
  status text not null default 'created'
    check (status in ('created', 'uploaded', 'failed', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.qa_results (
  id uuid primary key default extensions.uuid_generate_v4(),
  workflow_run_id uuid references public.workflow_runs(id) on delete set null,
  asset_id uuid references public.generated_assets(id) on delete cascade,
  design_spec_id uuid references public.design_specs(id) on delete set null,
  brand_score numeric(4,2) not null check (brand_score >= 0 and brand_score <= 10),
  readability_score numeric(4,2) not null check (readability_score >= 0 and readability_score <= 10),
  layout_score numeric(4,2) not null check (layout_score >= 0 and layout_score <= 10),
  overall_score numeric(4,2) not null check (overall_score >= 0 and overall_score <= 10),
  issues jsonb not null default '[]'::jsonb,
  status text not null
    check (status in ('pass', 'retry_design', 'human_review')),
  review_required boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.publishing_logs (
  id uuid primary key default extensions.uuid_generate_v4(),
  workflow_run_id uuid references public.workflow_runs(id) on delete set null,
  generated_content_id uuid references public.generated_contents(id) on delete set null,
  asset_id uuid references public.generated_assets(id) on delete set null,
  platform text not null,
  external_post_id text,
  status text not null default 'not_ready'
    check (status in ('not_ready', 'ready', 'published', 'failed', 'blocked')),
  error text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.performance_metrics (
  id uuid primary key default extensions.uuid_generate_v4(),
  publishing_log_id uuid references public.publishing_logs(id) on delete cascade,
  impressions integer not null default 0 check (impressions >= 0),
  reach integer not null default 0 check (reach >= 0),
  clicks integer not null default 0 check (clicks >= 0),
  saves integer not null default 0 check (saves >= 0),
  shares integer not null default 0 check (shares >= 0),
  comments integer not null default 0 check (comments >= 0),
  leads integer not null default 0 check (leads >= 0),
  conversions integer not null default 0 check (conversions >= 0),
  metadata jsonb not null default '{}'::jsonb,
  collected_at timestamptz not null default now()
);

create table if not exists public.workflow_logs (
  id uuid primary key default extensions.uuid_generate_v4(),
  workflow_run_id uuid not null references public.workflow_runs(id) on delete cascade,
  node_name text not null,
  input_summary text not null,
  output_summary text not null,
  status text not null
    check (status in ('started', 'success', 'error', 'retry', 'human_review')),
  error text,
  duration_ms integer not null check (duration_ms >= 0),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_raw_contents_source_id
  on public.raw_contents (source_id);
create index if not exists idx_extracted_insights_raw_content_id
  on public.extracted_insights (raw_content_id);
create index if not exists idx_generated_contents_workflow_run_id
  on public.generated_contents (workflow_run_id);
create index if not exists idx_generated_contents_insight_id
  on public.generated_contents (insight_id);
create index if not exists idx_design_specs_workflow_run_id
  on public.design_specs (workflow_run_id);
create index if not exists idx_design_specs_generated_content_id
  on public.design_specs (generated_content_id);
create index if not exists idx_generated_assets_workflow_run_id
  on public.generated_assets (workflow_run_id);
create index if not exists idx_generated_assets_design_spec_id
  on public.generated_assets (design_spec_id);
create index if not exists idx_qa_results_workflow_run_id
  on public.qa_results (workflow_run_id);
create index if not exists idx_qa_results_asset_id
  on public.qa_results (asset_id);
create index if not exists idx_publishing_logs_workflow_run_id
  on public.publishing_logs (workflow_run_id);
create index if not exists idx_publishing_logs_generated_content_id
  on public.publishing_logs (generated_content_id);
create index if not exists idx_publishing_logs_asset_id
  on public.publishing_logs (asset_id);
create index if not exists idx_performance_metrics_publishing_log_id
  on public.performance_metrics (publishing_log_id);
create index if not exists idx_workflow_logs_workflow_run_id
  on public.workflow_logs (workflow_run_id);

create index if not exists idx_workflow_runs_status
  on public.workflow_runs (status);
create index if not exists idx_generated_contents_status
  on public.generated_contents (status);
create index if not exists idx_design_specs_status
  on public.design_specs (status);
create index if not exists idx_qa_results_status
  on public.qa_results (status);
create index if not exists idx_brand_knowledge_category
  on public.brand_knowledge (category);
create index if not exists idx_brand_knowledge_tags
  on public.brand_knowledge using gin (tags);
create index if not exists idx_brand_knowledge_source_path
  on public.brand_knowledge (source_path);
create index if not exists idx_brand_knowledge_embedding
  on public.brand_knowledge using ivfflat (embedding vector_cosine_ops)
  with (lists = 100)
  where embedding is not null;

alter table public.workflow_runs enable row level security;
alter table public.sources enable row level security;
alter table public.raw_contents enable row level security;
alter table public.extracted_insights enable row level security;
alter table public.brand_knowledge enable row level security;
alter table public.generated_contents enable row level security;
alter table public.design_specs enable row level security;
alter table public.generated_assets enable row level security;
alter table public.qa_results enable row level security;
alter table public.publishing_logs enable row level security;
alter table public.performance_metrics enable row level security;
alter table public.workflow_logs enable row level security;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('source-assets', 'source-assets', false, 52428800, array['image/png', 'image/jpeg', 'image/webp', 'text/plain', 'text/markdown']),
  ('brand-assets', 'brand-assets', false, 52428800, array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']),
  ('generated-assets', 'generated-assets', false, 52428800, array['image/png']),
  ('exports', 'exports', false, 52428800, array['image/png', 'text/markdown', 'application/json'])
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
