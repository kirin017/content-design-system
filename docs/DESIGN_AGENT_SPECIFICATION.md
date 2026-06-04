# Design Agent Specification

## Purpose

Design Agent không trực tiếp tạo ảnh.

Nó tạo ra một JSON Design Spec để React Renderer chuyển thành ảnh.

```text
Content
→ Design Agent
→ JSON Design Spec
→ React Renderer
→ Puppeteer
→ PNG
```

---

# 1. Inputs

```json
{
  "platform": "instagram",
  "format": "square",
  "content_type": "listicle",
  "headline": "5 automation giúp founder tiết kiệm 20h/tuần",
  "subtitle": "Dành cho SME đang scale marketing",
  "cta": "Comment AI để nhận checklist",
  "brand_id": "default"
}
```

---

# 2. Output JSON Design Spec

```json
{
  "version": "1.0",
  "platform": "instagram",
  "size": {
    "width": 1080,
    "height": 1080
  },
  "template": "listicle",
  "theme": "dark",
  "brand": {
    "primaryColor": "#111827",
    "accentColor": "#22C55E",
    "backgroundColor": "#020617",
    "textColor": "#FFFFFF",
    "fontHeading": "Inter",
    "fontBody": "Inter",
    "logoUrl": "https://example.com/logo.png"
  },
  "content": {
    "headline": "5 automation giúp founder tiết kiệm 20h/tuần",
    "subtitle": "Dành cho SME đang scale marketing",
    "items": [
      "Lead capture tự động",
      "Follow-up tự động",
      "Báo cáo tự động"
    ],
    "cta": "Comment AI để nhận checklist"
  },
  "visual": {
    "backgroundStyle": "gradient",
    "decoration": "geometric",
    "density": "medium"
  }
}
```

---

# 3. Template Types

## hero_post

Best for:
- Announcement
- Launch
- Strong POV

## listicle

Best for:
- Tips
- Checklist
- Tools
- Mistakes

## quote

Best for:
- Thought leadership
- Founder insight
- Strong opinion

## before_after

Best for:
- Case study
- Transformation
- Client result

## framework_diagram

Best for:
- Educational post
- System thinking
- Process explanation

---

# 4. Template Selection Rules

```text
If content_type = checklist → listicle
If content_type = case_study → before_after
If content_type = opinion → quote
If content_type = framework → framework_diagram
If content_type = announcement → hero_post
```

Fallback:
```text
hero_post
```

---

# 5. React Renderer Architecture

```text
renderer/
├── src/
│   ├── templates/
│   │   ├── HeroPost.tsx
│   │   ├── Listicle.tsx
│   │   ├── Quote.tsx
│   │   ├── BeforeAfter.tsx
│   │   └── FrameworkDiagram.tsx
│   ├── components/
│   │   ├── Logo.tsx
│   │   ├── TextBlock.tsx
│   │   ├── Background.tsx
│   │   └── CTA.tsx
│   ├── schema/
│   │   └── designSpec.ts
│   └── render.tsx
```

---

# 6. Zod Schema

```ts
import { z } from "zod";

export const DesignSpecSchema = z.object({
  version: z.string(),
  platform: z.string(),
  size: z.object({
    width: z.number(),
    height: z.number()
  }),
  template: z.enum([
    "hero_post",
    "listicle",
    "quote",
    "before_after",
    "framework_diagram"
  ]),
  theme: z.string(),
  brand: z.object({
    primaryColor: z.string(),
    accentColor: z.string(),
    backgroundColor: z.string(),
    textColor: z.string(),
    fontHeading: z.string(),
    fontBody: z.string(),
    logoUrl: z.string().optional()
  }),
  content: z.object({
    headline: z.string(),
    subtitle: z.string().optional(),
    items: z.array(z.string()).optional(),
    cta: z.string().optional()
  }),
  visual: z.object({
    backgroundStyle: z.string(),
    decoration: z.string(),
    density: z.string()
  })
});
```

---

# 7. Puppeteer Export

```ts
import puppeteer from "puppeteer";

export async function exportPng(url: string, outputPath: string) {
  const browser = await puppeteer.launch({
    headless: true
  });

  const page = await browser.newPage();

  await page.setViewport({
    width: 1080,
    height: 1080,
    deviceScaleFactor: 1
  });

  await page.goto(url, {
    waitUntil: "networkidle0"
  });

  await page.screenshot({
    path: outputPath,
    type: "png"
  });

  await browser.close();
}
```

---

# 8. Visual QA Rules

Check:

- Headline not longer than 14 words
- CTA visible
- No text overflow
- Contrast ratio acceptable
- Logo inside safe margin
- Text inside safe area
- Brand colors used
- Image dimensions correct

Scoring:

```json
{
  "brand_score": 9,
  "readability_score": 8,
  "layout_score": 8,
  "overall_score": 8.3,
  "status": "pass",
  "issues": []
}
```

---

# 9. Auto Retry Logic

If headline too long:
- Ask Writer Agent to shorten headline

If text overflow:
- Reduce font size
- Switch template
- Split into carousel

If brand score low:
- Regenerate design spec with stricter brand constraints

If readability low:
- Increase contrast
- Simplify layout

---

# 10. MVP Scope

Build only:

- 5 templates
- 1 brand
- 1 format: 1080x1080
- PNG export
- Manual approval

Then expand to:
- Carousel
- Multi-brand
- A/B testing
- Auto publishing
