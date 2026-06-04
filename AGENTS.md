# AGENTS.md

## Project Name

AI Content & Design Generation System for Bếp Yêu Thương / CDTET.

## What This Project Is

This repository defines and builds a controlled AI pipeline that generates original brand-safe content, creates JSON Design Specs, renders branded visuals, checks quality, stores workflow state in Supabase, and keeps human review before publishing.

The current business domain is Bếp Yêu Thương (BYT): a healthy F&B, proactive health, membership, community, affiliate/CTV, point-of-sale, and brand-alliance ecosystem. CDTET content planning is used to grow groups, sales collaborators, membership behavior, and local partner networks.

Build the system as an inspectable pipeline, not as one large autonomous agent.

## Source Of Truth

Before implementing or changing behavior, read the relevant files in `docs/`:

- `docs/AI_CONTENT_DESIGN_SYSTEM.md`: product vision, architecture, data layers, roadmap.
- `docs/AI_CONTENT_DESIGN_SYSTEM_TECHNICAL_BLUEPRINT.md`: technical blueprint, KPI, high-level schema.
- `docs/SUPABASE_DATABASE_DESIGN.md`: database tables, indexes, storage buckets, RAG priority, security notes.
- `docs/LANGGRAPH_AGENT_DESIGN.md`: graph state, workflow nodes, conditional routing, retry strategy, logging.
- `docs/DESIGN_AGENT_SPECIFICATION.md`: JSON Design Spec, template rules, renderer architecture, QA rules.
- `docs/CDTET-my-team.md`: content pillars for group growth, CTV/sales, membership, alliances, and daily schedule.
- `docs/TONG-QUAN_BEP_YEU_THUONG.md`: BYT brand, business model, products, membership, roles, policies, health-claim safety, and partner rules.

Do not invent brand facts, prices, commission policies, health claims, product details, or partner rules. If a detail is not in docs or persisted data, treat it as unverified and route to human review.

## Core Principles

- External content is only a signal for trends, topics, pain points, and frameworks.
- Brand knowledge is the source of truth for content generation.
- Historical content teaches brand voice.
- Performance data is the optimization layer.
- The design system is the consistency layer.
- LangGraph workflow state is the scale layer.
- Every workflow step must be inspectable, retryable, reversible, and logged.
- Do not copy or lightly rewrite external content.
- Do not use third-party images unless permission is owned, licensed, or partner-approved.

Recommended data weighting:

1. Brand Knowledge
2. Historical Content
3. Performance Data
4. External Intelligence
5. Design Knowledge

## Brand And Content Context

BYT positioning:

- Brand: Bếp Yêu Thương.
- Slogan: Ăn lành - Uống sạch - Sống yêu thương.
- Domain: healthy F&B, proactive health, community care, membership, B2B2C.
- Core model: healthy products -> membership -> ambassador -> sale/affiliate/leader -> linked points -> brand alliance -> community -> repurchase -> personalized nutrition journey.

Primary audiences and roles:

- Direct customers: office workers, parents, mothers, healthy lifestyle users, people who want convenient clean meals/drinks.
- Membership customers: customers buying cards/packages for recurring healthy products at preferred prices.
- Ambassadors: people who spread trusted product experience.
- Sale/affiliate/CTV/leader: collaborators who sell, introduce customers, build groups, or manage teams.
- Linked points: cafes, spas, gyms, stores, offices, schools, and other locations with suitable customer flow.
- Brand-alliance partners: real businesses with real products/services and compatible customers.

Important content pillars from CDTET:

- Group-pull content: daily deals, group buying, menu updates, savings comparisons, feedback, minigames.
- Zero-capital business / CTV: income opportunities, sales training, affiliate scripts, deal packs, revenue transparency, recognition.
- Membership / "Hôm nay Bếp có gì?": daily menu, membership benefits, challenges, feedback, upsell to recurring plans.
- Alliance and points of sale: partner benefits, point-opening checklist, cross-sell deals, point recruitment, recognition.

Content tone should be practical, warm, community-oriented, clear, and sales-friendly without exaggeration. Prefer concrete customer benefits and habit-building language over hype.

## Health, Policy, And Compliance Rules

BYT content often touches food, nutrition, wellness, membership, commissions, and partner rules. Treat these as high-risk for accuracy.

Allowed health language:

- Support healthy eating.
- Support clean drinking.
- Support better habits.
- Support nutrition intake.
- Suitable for people who want a healthier lifestyle.
- Support proactive health routines.
- Support portion control when used correctly.

Forbidden health language:

- Cure, treat, replace medicine, or guarantee disease improvement.
- Guaranteed weight loss for everyone.
- Drink/eat this and you will lose weight or cure illness.
- 100% effective.
- Better than medicine.
- Doctor-recommended unless BYT has approved evidence.

When customers have medical conditions, generated content should defer to qualified professionals and avoid personalized medical advice.

Human review is required for:

- Any factual health, nutrition, legal, financial, policy, price, commission, KPI, or membership claim.
- Any risk_score > 6.
- brand_score < 6.
- visual QA score < 6.
- Source permission that is not owned, licensed, or partner-approved.
- Copyright uncertainty.
- New brand, new template, new partner, or new product line.
- Auto-publishing decisions.

## Recommended Stack

- Orchestration: LangGraph.
- Database: Supabase, PostgreSQL, pgvector, Supabase Storage.
- AI models: OpenAI for generation, Claude for review/reasoning-heavy QA, Gemini or another vision-capable model for visual analysis.
- Rendering: React, TailwindCSS, Puppeteer. Use Next.js only if needed as a headless renderer host.
- Validation: TypeScript, Zod.

## Integration Boundary

This repository is not the main app and should not build a standalone product UI, admin dashboard, landing page, or review screen.

Develop backend/agent/rendering features that can be integrated into the main app through typed APIs, services, workers, packages, database records, and storage outputs.

Human review and manual approval should be represented as workflow state, database status, API contracts, and events for the main app to display. Do not create UI here unless the user explicitly requests a temporary test harness.

React is allowed only for headless design rendering templates that Puppeteer exports to PNG. Those templates are production rendering components, not an interactive user interface.

## Accepted Architecture Decisions

These decisions are accepted for the next implementation phases:

- Build a core package for shared logic and typed contracts, then expose it through worker/API adapters as needed by the main app.
- Start with Supabase minimal schema before agent implementation so workflow state, review status, and logs are traceable from the beginning.
- MVP workflow starts at `writer_agent`, not `collect_content`. Source collection/crawling comes later.
- Brand knowledge ingestion may use automated chunking from docs, but each chunk must include metadata such as `category`, `tags`, `risk_level`, and `review_required`.
- Sensitive BYT facts such as health claims, prices, membership terms, commissions, KPI, policy, and partner rules must be flagged for human review unless explicitly approved.
- Create Zod schemas and shared TypeScript types before implementing agents or renderer logic.
- Design Spec generation comes before rendering. Renderer must consume the validated Design Spec contract.
- PNG rendering should be added early enough to validate the design system, but renderer remains headless.
- Visual QA should combine deterministic rule-based checks with optional vision-model review when available.
- Approval belongs to the main app UI. This repo stores and exposes `approval_status`, review reasons, workflow state, and asset/result data only.

## Final Output Contract

The final workflow output for the main app is one rendered image plus one Markdown caption.

Minimum output shape:

```json
{
  "workflow_run_id": "",
  "generated_content_id": "",
  "design_spec_id": "",
  "asset": {
    "asset_id": "",
    "image_url": "",
    "file_type": "png",
    "width": 1080,
    "height": 1080
  },
  "caption": {
    "format": "markdown",
    "markdown": "",
    "platform": "",
    "content_type": ""
  },
  "qa": {
    "status": "pass | retry_design | human_review",
    "overall_score": 0,
    "issues": []
  },
  "approval_status": "pending | approved | rejected",
  "publish_status": "not_ready | ready | published | failed"
}
```

Caption rules:

- Caption must be original, brand-safe, and generated from brand knowledge plus approved insight.
- Caption is Markdown, not HTML.
- Caption should include the post body and CTA when appropriate.
- Markdown must be suitable for the main app to preview, edit, approve, and publish.
- Do not include unsupported factual, health, price, membership, commission, KPI, or policy claims unless they are traceable to approved brand knowledge and routed through human review when required.

## Repository Shape

Current repository is documentation-first. When adding implementation, prefer integration-ready modules and services over app screens. Follow this monorepo direction unless a more specific architecture already exists:

```text
apps/
  api/
  agents/
  renderer/
packages/
  shared/
  design-system/
  prompts/
supabase/
  migrations/
  seed/
  policies/
docs/
brand_knowledge/
```

Do not create broad scaffolding just because the structure is recommended. Add only the parts needed for the requested milestone, and keep outputs consumable by the main app.

## LangGraph Workflow

Full target workflow:

```text
collect_content
-> extract_insights
-> writer_agent
-> brand_agent
-> design_agent
-> render_agent
-> visual_qa_agent
-> approval_gate
-> publishing_agent
-> performance_collector
```

MVP workflow:

```text
writer_agent
-> brand_agent
-> design_agent
-> render_agent
-> visual_qa_agent
-> human_review
```

Conditional routing:

- Brand pass -> design_agent.
- Brand revise -> writer_agent.
- Brand risk -> human_review.
- Visual QA pass -> approval_gate.
- Visual QA retry -> design_agent.
- Visual QA fail -> human_review.
- Approved -> publish.
- Rejected -> stop.

Retry limits:

- Writer Agent: 2.
- Design Agent: 3.
- Render Agent: 2.
- Visual QA Agent: 2.

After the retry limit is reached, route to human review.

## Required Agent Responsibilities

Research Agent:

- Collect only from approved sources.
- Store source URL, permission level, and raw content.
- Extract topic, audience, pain point, framework, trend, and risk.
- Never copy source text into final content.

Writer Agent:

- Retrieve brand knowledge before writing.
- Generate original Vietnamese-first content for BYT/CDTET unless another language is explicitly requested.
- Produce headline, body, CTA, platform, and content_type.
- Use external insight only as input signal.

Brand Agent:

- Check tone, positioning, originality, genericness, and safety.
- Flag exaggerated health claims, unsupported revenue claims, and policy-sensitive statements.
- Return pass, revise, or human_review.

Design Agent:

- Select the best template.
- Generate JSON Design Spec only.
- Never generate the final image directly.
- Never put text inside AI-generated background images.
- Keep text, logo, and CTA as React-rendered elements.

Render Agent:

- Validate JSON Design Spec with Zod before rendering.
- Render the correct React template.
- Export PNG through Puppeteer.
- Upload output to Supabase Storage.
- Store generated asset metadata.
- Fail safely on invalid spec, missing template, missing brand tokens, or export failure.

Visual QA Agent:

- Check overflow, readability, contrast, logo placement, safe margin, brand colors, dimensions, spelling, and CTA visibility.
- Score brand, readability, layout, and overall quality.

Publishing Agent:

- Publish only when `qa_status = pass` and `approval_status = approved`.
- Store platform post IDs and publishing logs.
- Do not auto-publish during MVP unless the user explicitly changes scope.
- Expose publish readiness/status for the main app instead of building a publishing UI here.

Performance Agent:

- Store impressions, reach, clicks, saves, shares, comments, leads, conversions.
- Update template, hook, CTA, and content pillar learnings.
- Feed performance into future generation without overriding brand safety.

## Supabase Rules

Required tables:

- `sources`
- `raw_contents`
- `extracted_insights`
- `brand_knowledge`
- `generated_contents`
- `design_specs`
- `generated_assets`
- `qa_results`
- `publishing_logs`
- `performance_metrics`
- `workflow_logs`

Recommended storage buckets:

- `source-assets`
- `brand-assets`
- `generated-assets`
- `exports`

Security:

- Never expose the Supabase service role key in client-side code.
- Use service role only in backend or worker environments.
- Enable RLS before the main app or any client-facing surface reads/writes Supabase data.
- Add audit logs before production use.
- Store enough metadata to trace each generated output back to source signal, brand knowledge, approval, and render result.

Every workflow node must log:

- `workflow_run_id`
- `node_name`
- `input_summary`
- `output_summary`
- `status`
- `error`
- `duration_ms`

## JSON Design Spec Rules

All design specs must validate with Zod before use:

```json
{
  "version": "1.0",
  "platform": "",
  "size": {
    "width": 1080,
    "height": 1080
  },
  "template": "",
  "theme": "",
  "brand": {
    "primaryColor": "",
    "accentColor": "",
    "backgroundColor": "",
    "textColor": "",
    "fontHeading": "",
    "fontBody": "",
    "logoUrl": ""
  },
  "content": {
    "headline": "",
    "subtitle": "",
    "items": [],
    "cta": ""
  },
  "visual": {
    "backgroundStyle": "",
    "decoration": "",
    "density": ""
  }
}
```

Template enum:

- `hero_post`
- `listicle`
- `quote`
- `before_after`
- `framework_diagram`

Template selection:

- `checklist` or `tips` -> `listicle`.
- `case_study` -> `before_after`.
- `opinion` -> `quote`.
- `framework` -> `framework_diagram`.
- `announcement` -> `hero_post`.
- Fallback -> `hero_post`.

Rendering rules:

- MVP output is 1080x1080 PNG.
- Use safe margins.
- Keep headline under 14 words when possible.
- Keep CTA visible.
- Avoid important text near edges.
- Use React components for text, logo, CTA, and layout.
- Do not render important text inside generated images.
- Do not add interactive UI controls to renderer templates unless they are only for a temporary local test harness.

Visual QA scoring:

```text
>= 8.0  pass
6.0-7.9 retry_design
< 6.0  human_review
```

## Prompting Rules

Prompts must:

- Request structured JSON when the output is consumed downstream.
- Include brand constraints from BYT/CDTET docs.
- Include platform and format constraints.
- Include copyright-safe instructions.
- Include retry instructions for invalid output.
- Ask for original content, not rewrites of external sources.

Prompts must not:

- Ask models to copy external articles.
- Ask models to reproduce copyrighted images.
- Ask models to imitate a living creator's exact style.
- Ask models to make unverified health, revenue, or policy claims.

## Code Quality Rules

TypeScript:

- Use strict TypeScript.
- Avoid `any` unless there is a narrow, justified reason.
- Export shared types from `packages/shared` when the same contract is used across apps/packages.
- Validate external inputs with Zod.

Errors:

- Every agent node must return structured errors.
- Include node name, message, retryability, and relevant IDs.

Example:

```json
{
  "status": "error",
  "node": "design_agent",
  "message": "Invalid template type",
  "retryable": true
}
```

Testing:

- Design Spec validation.
- Template rendering.
- Supabase insert/read.
- LangGraph routing.
- Retry-limit routing.
- QA scoring logic.
- Human-review routing for health, policy, price, factual, and copyright-sensitive content.

## MVP Scope

Build first:

- One primary brand: BYT.
- One social visual format: 1080x1080 PNG.
- Five templates.
- Manual approval as workflow/database/API state for the main app.
- Supabase state and storage.
- Basic LangGraph workflow.
- Basic Visual QA.
- BYT/CDTET brand knowledge ingestion.
- Integration-ready services/packages/workers.

Do not build in MVP unless explicitly requested:

- Standalone UI, dashboard, landing page, or review screen.
- Multi-brand orchestration.
- Full auto-publishing.
- Complex carousel generation.
- A/B testing.
- Advanced performance learning.

## Development Priority

1. Supabase schema.
2. Brand knowledge ingestion for BYT/CDTET.
3. Writer Agent.
4. Brand Agent.
5. Design Spec schema.
6. Headless React render templates.
7. Puppeteer export.
8. Visual QA Agent.
9. Approval gate.
10. Publishing logs and guarded publishing.
11. Performance learning.

## Definition Of Done

A feature is done only when:

- It has typed inputs and outputs.
- It validates data before use.
- It logs workflow state.
- It handles errors safely.
- It stores important results in Supabase when relevant.
- It has focused tests for the changed behavior.
- It does not bypass human review when required.
- It preserves brand safety, traceability, and copyright safety.

## Final Instruction For Coding Agents

Prioritize correctness, traceability, brand safety, and human review over automation speed.

When uncertain, read the relevant doc, preserve the pipeline boundaries, store the state, and route risky outputs to human review.
