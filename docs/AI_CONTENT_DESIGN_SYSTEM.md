# AI Content & Design Generation System

## Mục tiêu

Xây dựng hệ thống tự động:

Content Source → Content Analysis → Rewrite → Brand Adaptation → Design Generation → QA → Publish

Hệ thống có khả năng:
- Tạo content theo brand
- Tạo visual tự động
- Học từ dữ liệu hiệu suất
- Scale nhiều brand
- Scale nhiều kênh phân phối

## Kiến trúc tổng thể

External Sources
↓
Content Intelligence Layer
↓
Brand Knowledge Layer
↓
Writer Agent
↓
Design Agent
↓
Visual QA Agent
↓
Publishing Agent
↓
Performance Feedback

## Tech Stack

### Orchestration
- LangGraph

### Database
- Supabase
- PostgreSQL
- pgvector
- Storage

### Design Engine
- React
- TailwindCSS
- Puppeteer

### AI Models
- GPT

## Data Architecture

### Layer 1: External Intelligence
Nguồn:
- YouTube
- TikTok
- Reddit
- LinkedIn
- Blog ngành
- Newsletter

Chỉ extract:
- Trend
- Insight
- Framework
- Pain Point
- Topic

### Layer 2: Brand Knowledge
Nguồn dữ liệu nội bộ:
- Case Study
- SOP
- Framework
- Customer Interview
- Sales Call
- FAQ
- Internal Notes

### Layer 3: Historical Content
Lưu toàn bộ content đã xuất bản để học brand voice.

### Layer 4: Performance Data
Lưu:
- Reach
- Click
- Save
- Share
- Comment
- Lead
- Conversion

### Layer 5: Design Knowledge
Lưu hiệu suất template để tối ưu lựa chọn layout.

## Agent Architecture

### Research Agent
- Thu thập nguồn
- Extract insight
- Đánh giá độ liên quan

### Writer Agent
- Sinh content từ Brand Knowledge + Insight

### Brand Agent
- Kiểm tra tone of voice
- Kiểm tra positioning

### Design Agent
- Chọn template
- Sinh JSON Design Spec

### Visual QA Agent
- Kiểm tra overflow
- Kiểm tra màu sắc
- Kiểm tra logo
- Kiểm tra readability

### Publishing Agent
- Facebook
- LinkedIn
- Website
- Email

## Design Generation System

Design Agent
↓
JSON Design Spec
↓
React Renderer
↓
Puppeteer
↓
PNG

### Template MVP
- HeroPost
- Listicle
- Quote
- BeforeAfter
- FrameworkDiagram

## Database Tables

- sources
- raw_contents
- extracted_insights
- brand_knowledge
- generated_contents
- design_specs
- generated_assets
- qa_results
- performance_metrics

## Development Roadmap

### Phase 1
- 5 templates
- 1 brand
- 1 platform
- Human review

### Phase 2
- Visual QA
- Auto retry
- Template scoring

### Phase 3
- Multi-brand
- Multi-platform
- Carousel generation
- Auto publishing

## Nguyên tắc cốt lõi

External Sources chỉ cung cấp:
- Signal
- Trend
- Idea

Brand Knowledge mới là nguồn tạo nội dung.

Tỷ lệ dữ liệu đề xuất:
- 40% Brand Knowledge
- 25% Historical Content
- 20% Performance Data
- 10% External Intelligence
- 5% Design Knowledge
