# MVP Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the integration-ready MVP foundation for the BYT/CDTET content and design pipeline: Supabase schema, strict shared contracts, brand-knowledge ingestion, deterministic writer/brand/design/QA services, and a headless renderer contract.

**Architecture:** Keep this repository backend/worker oriented. Shared Zod contracts live in `packages/shared`; Supabase DDL lives in `supabase/migrations`; worker logic lives in `apps/agents`; renderer contracts and template selection stay headless and testable before any UI.

**Tech Stack:** TypeScript, Zod, Vitest, PostgreSQL/Supabase, React/Puppeteer for later renderer execution.

---

### Task 1: Workspace And Test Harness

**Files:**
- Create: `package.json`
- Create: `tsconfig.base.json`
- Create: `vitest.config.ts`
- Create: `packages/shared/package.json`
- Create: `packages/shared/src/index.ts`

- [x] **Step 1: Write the failing package/test command expectation**

Run: `npm test`

Expected: FAIL because no workspace package or test command exists yet.

- [x] **Step 2: Add minimal workspace configuration**

Create a strict npm workspace with Vitest and TypeScript.

- [x] **Step 3: Run dependency install**

Run: `npm install`

Expected: dependencies are installed and a lockfile is generated.

- [x] **Step 4: Run test command**

Run: `npm test`

Expected: PASS once tests exist; initially this may report no tests until Task 2 adds them.

### Task 2: Shared Contracts

**Files:**
- Create: `packages/shared/src/design-spec.ts`
- Create: `packages/shared/src/content.ts`
- Create: `packages/shared/src/workflow.ts`
- Create: `packages/shared/src/qa.ts`
- Create: `packages/shared/src/errors.ts`
- Create: `packages/shared/src/supabase.ts`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/src/*.test.ts`

- [x] **Step 1: Write failing tests for Design Spec validation**

Tests must prove:
- Valid 1080x1080 BYT spec parses.
- Unknown template is rejected.
- Non-1080x1080 MVP dimensions are rejected.
- Headline word count helper flags over-14-word headlines.

- [x] **Step 2: Implement minimal Design Spec schema**

Use Zod enum values from `AGENTS.md`: `hero_post`, `listicle`, `quote`, `before_after`, `framework_diagram`.

- [x] **Step 3: Write failing tests for final output and workflow contracts**

Tests must prove:
- Final output contains `workflow_run_id`, asset metadata, Markdown caption, QA status, approval status, and publish status.
- Risk-sensitive generated content routes to human review.
- Workflow log entries require `workflow_run_id`, `node_name`, summaries, status, and duration.

- [x] **Step 4: Implement minimal content/workflow/QA schemas**

Use exact status enums from `AGENTS.md` where specified.

### Task 3: Supabase Migration

**Files:**
- Create: `supabase/migrations/202606040001_mvp_foundation.sql`
- Create: `supabase/seed/brand_knowledge_seed.sql`
- Create: `packages/shared/src/migration.test.ts`

- [x] **Step 1: Write failing migration tests**

Tests must scan the migration SQL and prove it defines all required tables, enables RLS on each public table, creates the four storage buckets, indexes foreign keys/status columns, and includes `workflow_logs` fields required by `AGENTS.md`.

- [x] **Step 2: Implement migration SQL**

Create required tables:
`sources`, `raw_contents`, `extracted_insights`, `brand_knowledge`, `generated_contents`, `design_specs`, `generated_assets`, `qa_results`, `publishing_logs`, `performance_metrics`, `workflow_logs`.

Also create `workflow_runs` for durable workflow state and insert storage buckets `source-assets`, `brand-assets`, `generated-assets`, `exports`.

- [x] **Step 3: Run migration tests**

Run: `npm test -- migration`

Expected: PASS.

- [x] **Step 4: Apply migration to Supabase MCP project**

Project: `content-design-system` (`ehaxcmukuiqsxghvmveg`).

Run through Supabase MCP `_apply_migration` only after local tests pass.

- [x] **Step 5: Verify remote migration registration**

Run Supabase MCP `_list_migrations`.

Expected: `mvp_foundation` migration appears.

### Task 4: Brand Knowledge Ingestion

**Files:**
- Create: `apps/agents/src/brand-knowledge/ingest.ts`
- Create: `apps/agents/src/brand-knowledge/ingest.test.ts`
- Create: `apps/agents/package.json`
- Create: `apps/agents/src/index.ts`

- [x] **Step 1: Write failing ingestion tests**

Tests must prove:
- Markdown files become chunks with `title`, `content`, `category`, `tags`, `risk_level`, and `review_required`.
- Pricing, commission, KPI, policy, and health-sensitive chunks are review-required.
- Unknown facts are not approved automatically.

- [x] **Step 2: Implement local ingestion parser**

Read `brand_knowledge/` and selected `docs/` files from disk, chunk by headings, classify metadata deterministically, and return typed records for later Supabase insertion.

- [x] **Step 3: Run ingestion tests**

Run: `npm test -- ingest`

Expected: PASS.

### Task 5: Deterministic Agent Services

**Files:**
- Create: `apps/agents/src/writer-agent.ts`
- Create: `apps/agents/src/brand-agent.ts`
- Create: `apps/agents/src/design-agent.ts`
- Create: `apps/agents/src/visual-qa-agent.ts`
- Create: `apps/agents/src/workflow-routing.ts`
- Create: `apps/agents/src/*.test.ts`

- [x] **Step 1: Write failing writer/brand tests**

Tests must prove:
- Writer requires brand knowledge.
- Writer emits Vietnamese-first Markdown caption data with headline, body, CTA, platform, and content_type.
- Brand Agent flags forbidden health language and unsupported revenue/policy claims.

- [x] **Step 2: Implement writer/brand deterministic MVP**

No external model calls in tests. Produce safe draft content from provided inputs and brand facts.

- [x] **Step 3: Write failing design/QA/routing tests**

Tests must prove:
- Template selection follows `AGENTS.md`.
- Design Agent outputs valid JSON Design Spec only.
- QA score thresholds map to `pass`, `retry_design`, `human_review`.
- Retry limits route to human review.

- [x] **Step 4: Implement design/QA/routing services**

Use shared schemas and structured errors.

### Task 6: Headless Renderer Contract

**Files:**
- Create: `apps/renderer/package.json`
- Create: `apps/renderer/src/templates/*.tsx`
- Create: `apps/renderer/src/render.tsx`
- Create: `apps/renderer/src/render.test.ts`

- [x] **Step 1: Write failing renderer tests**

Tests must prove:
- Each of the five template names maps to a React component.
- Invalid specs fail before rendering.
- Render output includes a 1080x1080 root and CTA/headline text as React-rendered elements.

- [x] **Step 2: Implement renderer templates**

Keep templates headless, static, and non-interactive. Do not build a dashboard or review UI.

- [x] **Step 3: Run renderer tests**

Run: `npm test -- renderer`

Expected: PASS.

### Task 7: End-To-End MVP Contract

**Files:**
- Create: `apps/agents/src/mvp-workflow.ts`
- Create: `apps/agents/src/mvp-workflow.test.ts`

- [x] **Step 1: Write failing workflow contract test**

Test a full in-memory run:
`writer_agent -> brand_agent -> design_agent -> render_agent placeholder -> visual_qa_agent -> human_review/approval state`.

- [x] **Step 2: Implement in-memory workflow coordinator**

Return the final output contract from `AGENTS.md` with `approval_status = pending` and `publish_status = not_ready` unless explicit guarded approval exists.

- [x] **Step 3: Run full test suite**

Run: `npm test`

Expected: PASS.

### Task 8: Completion Verification

**Files:**
- Modify: this plan file

- [x] **Step 1: Run full verification**

Run: `npm test`

Expected: PASS.

- [x] **Step 2: Verify Supabase migration state**

Run Supabase MCP `_list_migrations`.

Expected: `mvp_foundation` appears on project `ehaxcmukuiqsxghvmveg`.

- [x] **Step 3: Audit against `AGENTS.md` MVP requirements**

Confirm each MVP foundation requirement has code, tests, migration, or documented pending scope evidence.

### Task 9: Puppeteer PNG Export

**Files:**
- Modify: `apps/renderer/package.json`
- Create: `apps/renderer/src/export-png.ts`
- Create: `apps/renderer/src/export-png.test.ts`

- [x] **Step 1: Write failing PNG export tests**

Tests must prove:
- A valid Design Spec exports a PNG file.
- The PNG signature is present.
- Invalid Design Specs fail before opening a browser.

- [x] **Step 2: Implement Puppeteer export**

Use the validated React renderer HTML, set a 1080x1080 viewport, render static HTML with Puppeteer, screenshot to PNG, and close the browser in a `finally` path.

- [x] **Step 3: Run PNG export tests**

Run: `npm test -- export-png`

Expected: PASS.

### Task 10: Approval Gate And Guarded Publishing

**Files:**
- Create: `apps/agents/src/approval-gate.ts`
- Create: `apps/agents/src/publishing-agent.ts`
- Create: `apps/agents/src/approval-publishing.test.ts`

- [x] **Step 1: Write failing approval/publishing tests**

Tests must prove high-risk outputs remain pending/human-review, approved pass-QA outputs become publish-ready, and publishing refuses anything not both `qa_status = pass` and `approval_status = approved`.

- [x] **Step 2: Implement approval and guarded publishing services**

Keep publishing as status/log generation only. Do not call external platforms.

- [x] **Step 3: Run approval/publishing tests**

Run: `npm test -- approval-publishing`

Expected: PASS.

### Task 11: Supabase Runtime Repository Boundary

**Files:**
- Create: `apps/agents/src/supabase-repository.ts`
- Create: `apps/agents/src/supabase-repository.test.ts`

- [x] **Step 1: Write failing Supabase repository tests**

Tests must prove workflow runs and workflow logs can be inserted and read through a Supabase-like client interface, and database errors return structured agent errors.

- [x] **Step 2: Implement repository boundary**

Use backend-only dependency injection for a Supabase client. Do not read or expose service-role keys in shared or renderer code.

- [x] **Step 3: Run repository tests**

Run: `npm test -- supabase-repository`

Expected: PASS.

### Task 12: Basic LangGraph MVP Workflow

**Files:**
- Modify: `apps/agents/package.json`
- Create: `apps/agents/src/langgraph-workflow.ts`
- Create: `apps/agents/src/langgraph-workflow.test.ts`

- [x] **Step 1: Write failing LangGraph workflow tests**

Tests must prove the graph runs the MVP nodes in order and returns the final output contract with pending approval and not-ready publishing.

- [x] **Step 2: Implement LangGraph workflow**

Use `@langchain/langgraph` with typed state annotations and deterministic nodes wrapping the existing writer, brand, design, render placeholder, visual QA, and human review services.

- [x] **Step 3: Run LangGraph workflow tests**

Run: `npm test -- langgraph-workflow`

Expected: PASS.

### Task 13: Render Agent Storage Boundary

**Files:**
- Create: `apps/agents/src/render-agent.ts`
- Create: `apps/agents/src/render-agent.test.ts`

- [x] **Step 1: Write failing render-agent tests**

Tests must prove Render Agent validates the Design Spec, exports PNG through an injected exporter, uploads to the `generated-assets` storage bucket, returns asset metadata, and fails safely with a structured error on invalid specs.

- [x] **Step 2: Implement render-agent service**

Keep Supabase Storage behind an injected interface. Do not read service-role keys in this service.

- [x] **Step 3: Run render-agent tests**

Run: `npm test -- render-agent`

Expected: PASS.
