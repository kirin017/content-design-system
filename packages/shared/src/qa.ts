import { z } from "zod";

export const QaStatusSchema = z.enum(["pass", "retry_design", "human_review"]);
export type QaStatus = z.infer<typeof QaStatusSchema>;

export const QaIssueSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  severity: z.enum(["low", "medium", "high"])
});

export type QaIssue = z.infer<typeof QaIssueSchema>;

export function scoreToQaStatus(score: number): QaStatus {
  if (score >= 8) {
    return "pass";
  }

  if (score >= 6) {
    return "retry_design";
  }

  return "human_review";
}

export const QaResultSchema = z
  .object({
    status: QaStatusSchema,
    brand_score: z.number().min(0).max(10),
    readability_score: z.number().min(0).max(10),
    layout_score: z.number().min(0).max(10),
    overall_score: z.number().min(0).max(10),
    issues: z.array(QaIssueSchema).default([])
  })
  .superRefine((result, context) => {
    const expected = scoreToQaStatus(result.overall_score);

    if (result.status !== expected) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `QA status ${result.status} does not match score-derived status ${expected}.`,
        path: ["status"]
      });
    }
  });

export type QaResult = z.infer<typeof QaResultSchema>;
