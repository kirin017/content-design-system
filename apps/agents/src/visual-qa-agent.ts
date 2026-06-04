import {
  DesignSpecSchema,
  QaResultSchema,
  countHeadlineWords,
  scoreToQaStatus,
  type DesignSpec,
  type QaIssue,
  type QaResult
} from "@byt/shared";

export function runVisualQa(spec: DesignSpec): QaResult {
  const parsed = DesignSpecSchema.parse(spec);
  const issues: QaIssue[] = [];
  let score = 9;

  if (countHeadlineWords(parsed.content.headline) > 14) {
    score -= 2;
    issues.push({
      code: "headline_too_long",
      message: "Headline should stay under fourteen words for the square template.",
      severity: "medium"
    });
  }

  if (!parsed.content.cta || parsed.content.cta.trim().length === 0) {
    score -= 1;
    issues.push({
      code: "cta_missing",
      message: "CTA must remain visible in MVP social posts.",
      severity: "medium"
    });
  }

  if (parsed.size.width !== 1080 || parsed.size.height !== 1080) {
    score -= 3;
    issues.push({
      code: "invalid_dimensions",
      message: "MVP renderer only supports 1080x1080 PNG output.",
      severity: "high"
    });
  }

  const overallScore = Math.max(0, Number(score.toFixed(1)));

  return QaResultSchema.parse({
    status: scoreToQaStatus(overallScore),
    brand_score: issues.some((issue) => issue.severity === "high") ? 6 : 8.5,
    readability_score: issues.some((issue) => issue.code === "headline_too_long")
      ? 7
      : 8.5,
    layout_score: overallScore,
    overall_score: overallScore,
    issues
  });
}
