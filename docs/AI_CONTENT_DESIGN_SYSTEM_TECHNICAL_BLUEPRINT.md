# AI Content & Design System - Technical Blueprint

## Vision
Xây dựng hệ thống AI tự động tạo content, thiết kế, QA và xuất bản đa kênh.

## Architecture

External Sources
-> Research Agent
-> Writer Agent
-> Brand Agent
-> Design Agent
-> React Renderer
-> Visual QA Agent
-> Publisher
-> Performance Feedback

## Tech Stack

- LangGraph
- Supabase
- OpenAI / Claude / Gemini
- Next.js
- React
- TailwindCSS
- Puppeteer
- pgvector

## Database

### sources
- id
- name
- type
- url
- trust_score
- permission

### raw_contents
- id
- source_id
- title
- content

### extracted_insights
- topic
- audience
- pain_point
- framework

### brand_knowledge
- case studies
- SOP
- framework
- interviews

### generated_contents
- headline
- body
- status

### design_specs
- spec_json

### generated_assets
- image_url

### performance_metrics
- reach
- engagement
- ctr
- conversions

## Agents

### Research Agent
Thu thập và phân tích nguồn.

### Writer Agent
Sinh content từ Brand Knowledge.

### Brand Agent
Kiểm tra tone và positioning.

### Design Agent
Sinh JSON Design Spec.

### Visual QA Agent
Kiểm tra branding, readability và layout.

### Publishing Agent
Đăng Facebook, LinkedIn, Website, Email.

## Design System

JSON Design Spec
-> React Renderer
-> Puppeteer
-> PNG
-> Supabase Storage

Templates:
- HeroPost
- Listicle
- Quote
- BeforeAfter
- FrameworkDiagram

## Roadmap

### Month 1
- Supabase
- LangGraph
- Writer Agent
- Brand Agent

### Month 2
- Design Agent
- React Renderer
- Puppeteer

### Month 3
- QA Agent
- Auto Publish
- Feedback Loop

## KPI

- 100 content/tháng
- <30s render
- >90% QA pass
- 95% automation

## Core Principle

External Content = Signal

Brand Knowledge = Truth

Performance Data = Optimization

Design System = Consistency

Agent System = Scale
