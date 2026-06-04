import { describe, expect, it } from "vitest";
import type { BrandKnowledgeRecord } from "@byt/shared";
import { reviewBrandContent } from "./brand-agent";
import { generateContentDraft } from "./writer-agent";

const baseKnowledge: BrandKnowledgeRecord[] = [
  {
    title: "BYT positioning",
    content:
      "Bep Yeu Thuong giup cong dong xay dung thoi quen an lanh, uong sach va song yeu thuong.",
    category: "positioning",
    tags: ["byt", "positioning"],
    risk_level: 2,
    risk_flags: [],
    review_required: false,
    source_path: "AGENTS.md",
    chunk_index: 0,
    metadata: { trusted_source: true }
  }
];

describe("writer agent", () => {
  it("requires brand knowledge before writing", () => {
    expect(() =>
      generateContentDraft({
        topic: "bua sang healthy",
        audience: "dan van phong",
        platform: "facebook",
        content_type: "checklist",
        brandKnowledge: []
      })
    ).toThrow(/brand knowledge/i);
  });

  it("emits Vietnamese-first Markdown caption data from approved brand knowledge", () => {
    const draft = generateContentDraft({
      topic: "bua sang healthy",
      audience: "dan van phong ban ron",
      platform: "facebook",
      content_type: "checklist",
      brandKnowledge: baseKnowledge,
      approvedInsight: "Nhieu nguoi bo bua sang vi thieu thoi gian."
    });

    expect(draft.language).toBe("vi");
    expect(draft.platform).toBe("facebook");
    expect(draft.content_type).toBe("checklist");
    expect(draft.headline).toContain("Bua sang");
    expect(draft.body).toContain("Bep Yeu Thuong");
    expect(draft.cta).toContain("Binh luan");
    expect(draft.caption_markdown).toContain("##");
  });
});

describe("brand agent", () => {
  it("flags forbidden health language for human review", () => {
    const result = reviewBrandContent({
      headline: "Uong detox de giam can nhanh",
      body: "San pham nay co the chua benh, dieu tri benh va thay the thuoc.",
      cta: "Mua ngay",
      platform: "facebook",
      content_type: "membership",
      language: "vi",
      risk_score: 0,
      risk_flags: []
    });

    expect(result.status).toBe("human_review");
    expect(result.risk_flags).toContain("health");
    expect(result.issues.map((issue) => issue.code)).toContain(
      "forbidden_health_claim"
    );
  });

  it("flags unsupported revenue, commission, KPI, and policy claims", () => {
    const result = reviewBrandContent({
      headline: "Kiem 10tr moi thang cung CTV",
      body:
        "Cam ket thu nhap 10tr/thang, hoa hong cao va chinh sach doi soat chac chan.",
      cta: "Dang ky",
      platform: "facebook",
      content_type: "ctv",
      language: "vi",
      risk_score: 0,
      risk_flags: []
    });

    expect(result.status).toBe("human_review");
    expect(result.risk_flags).toEqual(
      expect.arrayContaining(["revenue", "commission", "kpi", "policy"])
    );
    expect(result.issues.map((issue) => issue.code)).toContain(
      "unsupported_revenue_or_policy_claim"
    );
  });
});
