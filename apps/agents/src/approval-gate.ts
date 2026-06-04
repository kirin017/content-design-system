import type { FinalWorkflowOutput, RiskFlag } from "@byt/shared";

export type ApprovalGateStatus = "pending_approval" | "human_review";

export interface ApprovalGateInput {
  output: FinalWorkflowOutput;
  brandScore: number;
  riskScore: number;
  riskFlags: RiskFlag[];
}

export interface ApprovalGateResult {
  gate_status: ApprovalGateStatus;
  approval_status: "pending";
  publish_status: "not_ready";
  reasons: string[];
}

const sensitiveFlags = new Set<RiskFlag>([
  "health",
  "nutrition",
  "legal",
  "financial",
  "policy",
  "price",
  "commission",
  "kpi",
  "membership",
  "factual",
  "copyright",
  "source_permission",
  "new_brand",
  "new_template",
  "new_partner",
  "new_product_line",
  "revenue"
]);

export function evaluateApprovalGate(
  input: ApprovalGateInput
): ApprovalGateResult {
  const reasons: string[] = [];

  if (input.riskScore > 6) {
    reasons.push("risk_score_gt_6");
  }

  if (input.brandScore < 6) {
    reasons.push("brand_score_lt_6");
  }

  if (input.output.qa.status === "human_review") {
    reasons.push("qa_human_review");
  }

  if (input.output.qa.overall_score < 6) {
    reasons.push("qa_score_lt_6");
  }

  for (const flag of input.riskFlags) {
    if (sensitiveFlags.has(flag)) {
      reasons.push(`sensitive_${flag}`);
    }
  }

  return {
    gate_status: reasons.length > 0 ? "human_review" : "pending_approval",
    approval_status: "pending",
    publish_status: "not_ready",
    reasons: [...new Set(reasons)]
  };
}
