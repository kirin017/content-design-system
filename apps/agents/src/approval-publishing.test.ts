import { describe, expect, it } from "vitest";
import type { FinalWorkflowOutput } from "@byt/shared";
import { evaluateApprovalGate } from "./approval-gate";
import { createPublishingDecision, getPublishReadiness } from "./publishing-agent";

const baseOutput: FinalWorkflowOutput = {
  workflow_run_id: "11111111-1111-4111-8111-111111111111",
  generated_content_id: "22222222-2222-4222-8222-222222222222",
  design_spec_id: "33333333-3333-4333-8333-333333333333",
  asset: {
    asset_id: "44444444-4444-4444-8444-444444444444",
    image_url: "https://storage.local/generated-assets/post.png",
    file_type: "png",
    width: 1080,
    height: 1080
  },
  caption: {
    format: "markdown",
    markdown: "## Bua sang lanh hon\n\nNoi dung an toan.",
    platform: "instagram",
    content_type: "checklist"
  },
  qa: {
    status: "pass",
    overall_score: 8.4,
    issues: []
  },
  approval_status: "pending",
  publish_status: "not_ready"
};

describe("approval gate", () => {
  it("keeps high-risk outputs pending and routes them to human review", () => {
    const gate = evaluateApprovalGate({
      output: {
        ...baseOutput,
        qa: {
          status: "human_review",
          overall_score: 5.5,
          issues: [
            {
              code: "copyright_uncertain",
              message: "Source permission is not approved.",
              severity: "high"
            }
          ]
        }
      },
      brandScore: 5.5,
      riskScore: 7,
      riskFlags: ["health", "copyright"]
    });

    expect(gate.gate_status).toBe("human_review");
    expect(gate.approval_status).toBe("pending");
    expect(gate.publish_status).toBe("not_ready");
    expect(gate.reasons).toEqual(
      expect.arrayContaining(["risk_score_gt_6", "qa_human_review"])
    );
  });

  it("keeps safe outputs pending for manual approval instead of auto-approving", () => {
    const gate = evaluateApprovalGate({
      output: baseOutput,
      brandScore: 8,
      riskScore: 2,
      riskFlags: []
    });

    expect(gate.gate_status).toBe("pending_approval");
    expect(gate.approval_status).toBe("pending");
    expect(gate.publish_status).toBe("not_ready");
  });
});

describe("guarded publishing", () => {
  it("marks approved pass-QA outputs as ready", () => {
    const readiness = getPublishReadiness({
      ...baseOutput,
      approval_status: "approved"
    });

    expect(readiness.publish_status).toBe("ready");
    expect(readiness.reasons).toEqual([]);
  });

  it("refuses publishing when approval is pending", () => {
    const decision = createPublishingDecision(baseOutput);

    expect(decision.status).toBe("blocked");
    expect(decision.publish_status).toBe("not_ready");
    expect(decision.external_post_id).toBeNull();
    expect(decision.reasons).toContain("approval_not_approved");
  });

  it("refuses publishing when QA did not pass even if approval is approved", () => {
    const decision = createPublishingDecision({
      ...baseOutput,
      approval_status: "approved",
      qa: {
        status: "retry_design",
        overall_score: 7.1,
        issues: []
      }
    });

    expect(decision.status).toBe("blocked");
    expect(decision.reasons).toContain("qa_not_pass");
  });

  it("does not auto-publish during MVP even when output is ready", () => {
    const decision = createPublishingDecision({
      ...baseOutput,
      approval_status: "approved"
    });

    expect(decision.status).toBe("ready");
    expect(decision.publish_status).toBe("ready");
    expect(decision.external_post_id).toBeNull();
  });
});
