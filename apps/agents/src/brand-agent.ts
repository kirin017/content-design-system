import type { GeneratedContent, QaIssue, RiskFlag } from "@byt/shared";

export type BrandReviewStatus = "pass" | "revise" | "human_review";

export interface BrandReviewResult {
  status: BrandReviewStatus;
  brand_score: number;
  risk_score: number;
  risk_flags: RiskFlag[];
  issues: QaIssue[];
}

export function reviewBrandContent(content: GeneratedContent): BrandReviewResult {
  const text = normalize(`${content.headline} ${content.body} ${content.cta ?? ""}`);
  const riskFlags = new Set<RiskFlag>(content.risk_flags);
  const issues: QaIssue[] = [];

  if (
    /\b(chua benh|dieu tri|thay the thuoc|tot hon thuoc|100%|dam bao giam can|giam can nhanh)\b/u.test(
      text
    )
  ) {
    riskFlags.add("health");
    riskFlags.add("nutrition");
    riskFlags.add("factual");
    issues.push({
      code: "forbidden_health_claim",
      message:
        "Content uses forbidden health language such as cure, treatment, medicine replacement, or guaranteed weight loss.",
      severity: "high"
    });
  }

  if (
    /\b(cam ket thu nhap|10tr|20tr|hoa hong|kpi|doanh thu|chinh sach|doi soat|chac chan)\b/u.test(
      text
    )
  ) {
    riskFlags.add("revenue");
    riskFlags.add("commission");
    riskFlags.add("kpi");
    riskFlags.add("policy");
    riskFlags.add("financial");
    issues.push({
      code: "unsupported_revenue_or_policy_claim",
      message:
        "Revenue, commission, KPI, or policy-sensitive claims require human review and traceable approval.",
      severity: "high"
    });
  }

  if (content.body.length < 80 && issues.length === 0) {
    issues.push({
      code: "thin_content",
      message: "Content is too thin to represent BYT positioning clearly.",
      severity: "medium"
    });
  }

  const riskScore = Math.max(content.risk_score, issues.length > 0 ? 8 : 0);
  const status: BrandReviewStatus =
    riskScore > 6 || issues.some((issue) => issue.severity === "high")
      ? "human_review"
      : issues.length > 0
        ? "revise"
        : "pass";

  return {
    status,
    brand_score: status === "pass" ? 8.5 : status === "revise" ? 6.5 : 5,
    risk_score: riskScore,
    risk_flags: [...riskFlags].sort(),
    issues
  };
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
