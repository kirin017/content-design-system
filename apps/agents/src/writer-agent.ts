import { z } from "zod";
import {
  GeneratedContentSchema,
  type BrandKnowledgeRecord,
  type GeneratedContent,
  type RiskFlag
} from "@byt/shared";

export const WriterInputSchema = z.object({
  topic: z.string().min(1),
  audience: z.string().min(1),
  platform: z.string().min(1),
  content_type: z.string().min(1),
  brandKnowledge: z
    .array(z.custom<BrandKnowledgeRecord>())
    .min(1, "brand knowledge is required before writing"),
  approvedInsight: z.string().optional()
});

export type WriterInput = z.infer<typeof WriterInputSchema>;

export type WriterOutput = GeneratedContent & {
  caption_markdown: string;
};

export function generateContentDraft(input: WriterInput): WriterOutput {
  const parsed = WriterInputSchema.parse(input);
  const trustedKnowledge = parsed.brandKnowledge.filter(
    (item) => !item.review_required
  );
  const sourceKnowledge = trustedKnowledge[0] ?? parsed.brandKnowledge[0];

  if (!sourceKnowledge) {
    throw new Error("Writer Agent requires brand knowledge before writing.");
  }

  const headline = `${toTitleLead(parsed.topic)} cung Bep Yeu Thuong`;
  const insightSentence = parsed.approvedInsight
    ? `Tin hieu noi dung da duoc phe duyet: ${parsed.approvedInsight}`
    : "Bat dau tu mot thoi quen nho, de lap lai moi ngay.";
  const body = [
    `Bep Yeu Thuong goi y cach tiep can ${parsed.topic} cho ${parsed.audience}.`,
    insightSentence,
    "Noi dung uu tien loi ich cu the, ngon ngu am ap va khong dua ra cam ket suc khoe qua muc.",
    `Can cu thuong hieu: ${sourceKnowledge.content}`
  ].join("\n\n");
  const cta = "Binh luan de Bep gui goi y phu hop hon.";
  const riskFlags = collectKnowledgeRiskFlags(parsed.brandKnowledge);
  const riskScore = Math.max(
    0,
    ...parsed.brandKnowledge.map((item) => item.risk_level)
  );
  const captionMarkdown = `## ${headline}\n\n${body}\n\n**CTA:** ${cta}`;

  return GeneratedContentSchema.parse({
    headline,
    body,
    cta,
    caption_markdown: captionMarkdown,
    platform: parsed.platform,
    content_type: parsed.content_type,
    language: "vi",
    risk_score: riskScore,
    risk_flags: riskFlags
  }) as WriterOutput;
}

function collectKnowledgeRiskFlags(
  brandKnowledge: BrandKnowledgeRecord[]
): RiskFlag[] {
  return [...new Set(brandKnowledge.flatMap((item) => item.risk_flags))].sort();
}

function toTitleLead(value: string): string {
  const trimmed = value.trim();

  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}
