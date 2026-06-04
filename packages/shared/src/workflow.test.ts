import { describe, expect, it } from "vitest";
import {
  FinalWorkflowOutputSchema,
  GeneratedContentSchema,
  QaResultSchema,
  WorkflowLogEntrySchema,
  requiresHumanReview,
  scoreToQaStatus
} from "./index";

describe("workflow output contract", () => {
  it("validates the final output shape expected by the main app", () => {
    const result = FinalWorkflowOutputSchema.parse({
      workflow_run_id: "11111111-1111-4111-8111-111111111111",
      generated_content_id: "22222222-2222-4222-8222-222222222222",
      design_spec_id: "33333333-3333-4333-8333-333333333333",
      asset: {
        asset_id: "44444444-4444-4444-8444-444444444444",
        image_url: "https://storage.example.com/generated-assets/post.png",
        file_type: "png",
        width: 1080,
        height: 1080
      },
      caption: {
        format: "markdown",
        markdown: "## Bua sang gon nhe\n\nAn lanh hon moi ngay.",
        platform: "instagram",
        content_type: "checklist"
      },
      qa: {
        status: "pass",
        overall_score: 8.2,
        issues: []
      },
      approval_status: "pending",
      publish_status: "not_ready"
    });

    expect(result.asset.file_type).toBe("png");
    expect(result.caption.format).toBe("markdown");
  });

  it("requires workflow logs to be traceable and timed", () => {
    const log = WorkflowLogEntrySchema.parse({
      workflow_run_id: "11111111-1111-4111-8111-111111111111",
      node_name: "writer_agent",
      input_summary: "topic=breakfast habit",
      output_summary: "draft generated",
      status: "success",
      error: null,
      duration_ms: 42
    });

    expect(log.node_name).toBe("writer_agent");
    expect(log.duration_ms).toBeGreaterThan(0);
  });
});

describe("risk and QA routing", () => {
  it.each([
    [8, "pass"],
    [7.9, "retry_design"],
    [6, "retry_design"],
    [5.9, "human_review"]
  ] as const)("maps score %s to %s", (score, expectedStatus) => {
    expect(scoreToQaStatus(score)).toBe(expectedStatus);
  });

  it("validates QA result status against its score", () => {
    const parsed = QaResultSchema.parse({
      status: "retry_design",
      brand_score: 7,
      readability_score: 7.5,
      layout_score: 6.5,
      overall_score: 7,
      issues: [
        {
          code: "headline_too_long",
          message: "Headline should be shorter for the 1080 square template.",
          severity: "medium"
        }
      ]
    });

    expect(parsed.status).toBe("retry_design");
  });

  it("routes health, price, commission, KPI, policy, factual, and copyright risks to human review", () => {
    const content = GeneratedContentSchema.parse({
      headline: "Uong sua hat moi ngay",
      body: "Noi dung can kiem tra thong tin gia va suc khoe.",
      cta: "Nhan tin de duoc tu van",
      platform: "facebook",
      content_type: "membership",
      language: "vi",
      risk_score: 4,
      risk_flags: ["health", "price"]
    });

    expect(requiresHumanReview(content)).toBe(true);
  });

  it("routes high risk scores to human review even without explicit flags", () => {
    const content = GeneratedContentSchema.parse({
      headline: "Mo diem ban cung BYT",
      body: "Noi dung can kiem tra chinh sach hop tac.",
      cta: "Dang ky nhan thong tin",
      platform: "facebook",
      content_type: "alliance",
      language: "vi",
      risk_score: 7,
      risk_flags: []
    });

    expect(requiresHumanReview(content)).toBe(true);
  });
});
