# LangGraph Agent Design

## Purpose

LangGraph là bộ điều phối workflow multi-agent.

Nó quyết định:
- Agent nào chạy trước
- Khi nào retry
- Khi nào cần human review
- Khi nào publish
- Khi lỗi thì quay lại bước nào

---

# 1. Workflow Overview

```text
collect_content
→ extract_insights
→ writer_agent
→ brand_agent
→ design_agent
→ render_agent
→ visual_qa_agent
→ approval_gate
→ publishing_agent
→ performance_collector
```

---

# 2. State Object

```python
from typing import TypedDict, Optional, List, Dict, Any

class ContentState(TypedDict):
    source_id: str
    raw_content_id: Optional[str]
    insight_id: Optional[str]
    generated_content_id: Optional[str]
    design_spec_id: Optional[str]
    asset_id: Optional[str]
    qa_status: Optional[str]
    approval_status: Optional[str]
    publish_status: Optional[str]
    errors: List[str]
    metadata: Dict[str, Any]
```

---

# 3. Nodes

## collect_content

Responsibilities:
- Fetch RSS/API/manual input
- Store raw content in Supabase

Output:
- raw_content_id

## extract_insights

Responsibilities:
- Extract topic
- Extract pain point
- Extract audience
- Extract framework
- Score relevance and risk

Output:
- insight_id

## writer_agent

Responsibilities:
- Retrieve brand knowledge
- Generate headline, body, CTA
- Store generated content

Output:
- generated_content_id

## brand_agent

Responsibilities:
- Check brand voice
- Check positioning
- Check originality
- Reject weak content

Possible outputs:
- pass
- revise
- human_review

## design_agent

Responsibilities:
- Select template
- Generate JSON Design Spec
- Store design spec

Output:
- design_spec_id

## render_agent

Responsibilities:
- Send Design Spec to React Renderer
- Export PNG through Puppeteer
- Upload to Supabase Storage

Output:
- asset_id

## visual_qa_agent

Responsibilities:
- Check layout
- Check readability
- Check brand consistency
- Score asset

Output:
- pass
- retry_design
- human_review

## approval_gate

Responsibilities:
- Auto approve low-risk content
- Send high-risk content for human review

## publishing_agent

Responsibilities:
- Publish to platform
- Store publishing log

## performance_collector

Responsibilities:
- Pull performance metrics
- Update performance tables

---

# 4. Conditional Routing

```python
def route_after_brand_check(state):
    if state["metadata"]["brand_score"] >= 8:
        return "design_agent"
    if state["metadata"]["brand_score"] >= 6:
        return "writer_agent"
    return "approval_gate"
```

```python
def route_after_visual_qa(state):
    if state["qa_status"] == "pass":
        return "approval_gate"
    if state["qa_status"] == "retry_design":
        return "design_agent"
    return "approval_gate"
```

---

# 5. Retry Strategy

Recommended retry limits:

- Writer retry: 2
- Design retry: 3
- Render retry: 2
- QA retry: 2

After retry limit:
- Send to human review

---

# 6. Human-in-the-loop

Human review should happen when:

- Risk score > 6
- Fact claim detected
- QA score < 6
- Copyright risk detected
- New template being used
- New brand being onboarded

---

# 7. Memory

Short-term memory:
- Current workflow state

Long-term memory:
- Supabase
- Brand knowledge
- Historical content
- Performance metrics

---

# 8. Error Handling

Every node should log:

- workflow_run_id
- node_name
- input
- output
- error
- duration_ms

Recommended table:

```sql
create table workflow_logs (
  id uuid primary key default uuid_generate_v4(),
  workflow_run_id uuid,
  node_name text,
  status text,
  error text,
  duration_ms integer,
  created_at timestamptz default now()
);
```

---

# 9. MVP Graph

For MVP, start with:

```text
writer_agent
→ brand_agent
→ design_agent
→ render_agent
→ visual_qa_agent
→ human_review
```

Add source collection and publishing later.
