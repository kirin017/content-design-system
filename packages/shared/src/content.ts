import { z } from "zod";

export const RiskFlagSchema = z.enum([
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

export type RiskFlag = z.infer<typeof RiskFlagSchema>;

export const GeneratedContentSchema = z.object({
  id: z.string().uuid().optional(),
  headline: z.string().min(1),
  body: z.string().min(1),
  cta: z.string().min(1).optional(),
  caption_markdown: z.string().min(1).optional(),
  platform: z.string().min(1),
  content_type: z.string().min(1),
  language: z.string().min(2).default("vi"),
  risk_score: z.number().min(0).max(10).default(0),
  risk_flags: z.array(RiskFlagSchema).default([])
});

export type GeneratedContent = z.infer<typeof GeneratedContentSchema>;

export const CaptionSchema = z.object({
  format: z.literal("markdown"),
  markdown: z.string().min(1),
  platform: z.string().min(1),
  content_type: z.string().min(1)
});

export type Caption = z.infer<typeof CaptionSchema>;

const humanReviewFlags = new Set<RiskFlag>([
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

export function requiresHumanReview(content: GeneratedContent): boolean {
  return (
    content.risk_score > 6 ||
    content.risk_flags.some((flag) => humanReviewFlags.has(flag))
  );
}
