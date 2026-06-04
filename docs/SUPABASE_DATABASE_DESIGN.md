# Supabase Database Design

## Purpose

Supabase là trung tâm dữ liệu của hệ thống AI Content & Design.

Nó lưu:
- Content source
- Raw content
- Extracted insights
- Brand knowledge
- Generated content
- Design specs
- Generated assets
- QA results
- Publishing logs
- Performance metrics

---

# 1. Extensions

```sql
create extension if not exists "uuid-ossp";
create extension if not exists vector;
```

---

# 2. Tables

## sources

```sql
create table sources (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  type text not null,
  url text,
  trust_score numeric default 5,
  permission text default 'reference_only',
  crawl_frequency text default 'daily',
  status text default 'active',
  created_at timestamptz default now()
);
```

## raw_contents

```sql
create table raw_contents (
  id uuid primary key default uuid_generate_v4(),
  source_id uuid references sources(id),
  title text,
  content text,
  image_urls jsonb default '[]',
  source_url text,
  published_at timestamptz,
  collected_at timestamptz default now(),
  status text default 'new'
);
```

## extracted_insights

```sql
create table extracted_insights (
  id uuid primary key default uuid_generate_v4(),
  raw_content_id uuid references raw_contents(id),
  topic text,
  audience text,
  pain_point text,
  framework text,
  summary text,
  relevance_score numeric,
  novelty_score numeric,
  brand_fit_score numeric,
  risk_score numeric,
  created_at timestamptz default now()
);
```

## brand_knowledge

```sql
create table brand_knowledge (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  content text not null,
  category text,
  tags text[],
  embedding vector(1536),
  created_at timestamptz default now()
);
```

## generated_contents

```sql
create table generated_contents (
  id uuid primary key default uuid_generate_v4(),
  insight_id uuid references extracted_insights(id),
  headline text,
  body text,
  cta text,
  platform text,
  status text default 'draft',
  created_at timestamptz default now()
);
```

## design_specs

```sql
create table design_specs (
  id uuid primary key default uuid_generate_v4(),
  generated_content_id uuid references generated_contents(id),
  spec jsonb not null,
  template text,
  platform text,
  status text default 'pending_render',
  created_at timestamptz default now()
);
```

## generated_assets

```sql
create table generated_assets (
  id uuid primary key default uuid_generate_v4(),
  design_spec_id uuid references design_specs(id),
  image_url text,
  file_type text default 'png',
  width integer,
  height integer,
  created_at timestamptz default now()
);
```

## qa_results

```sql
create table qa_results (
  id uuid primary key default uuid_generate_v4(),
  asset_id uuid references generated_assets(id),
  brand_score numeric,
  readability_score numeric,
  layout_score numeric,
  overall_score numeric,
  issues jsonb default '[]',
  status text,
  created_at timestamptz default now()
);
```

## publishing_logs

```sql
create table publishing_logs (
  id uuid primary key default uuid_generate_v4(),
  generated_content_id uuid references generated_contents(id),
  asset_id uuid references generated_assets(id),
  platform text,
  external_post_id text,
  status text,
  published_at timestamptz
);
```

## performance_metrics

```sql
create table performance_metrics (
  id uuid primary key default uuid_generate_v4(),
  publishing_log_id uuid references publishing_logs(id),
  impressions integer default 0,
  reach integer default 0,
  clicks integer default 0,
  saves integer default 0,
  shares integer default 0,
  comments integer default 0,
  leads integer default 0,
  conversions integer default 0,
  collected_at timestamptz default now()
);
```

---

# 3. Indexes

```sql
create index idx_raw_contents_source_id on raw_contents(source_id);
create index idx_generated_contents_status on generated_contents(status);
create index idx_design_specs_status on design_specs(status);
create index idx_brand_knowledge_embedding on brand_knowledge using ivfflat (embedding vector_cosine_ops);
```

---

# 4. Storage Buckets

Recommended buckets:

- `source-assets`
- `generated-assets`
- `brand-assets`
- `exports`

---

# 5. Content Status Lifecycle

```text
new
→ extracted
→ qualified
→ generated
→ brand_checked
→ design_pending
→ rendered
→ qa_passed
→ approved
→ published
```

---

# 6. RAG Usage

Writer Agent should retrieve from:

```sql
brand_knowledge
historical_contents
performance_metrics
```

Priority:

1. Brand Knowledge
2. Historical Content
3. Performance Data
4. External Intelligence

---

# 7. Security Notes

For MVP:
- Use service role key only in backend.
- Never expose service role key to frontend.
- Enable RLS before public access.

For production:
- Separate admin, editor, reviewer roles.
- Add audit logs.
