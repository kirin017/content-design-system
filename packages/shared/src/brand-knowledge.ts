import { z } from "zod";
import { RiskFlagSchema } from "./content";

export const BrandKnowledgeRecordSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  category: z.string().min(1),
  tags: z.array(z.string().min(1)),
  risk_level: z.number().int().min(0).max(10),
  risk_flags: z.array(RiskFlagSchema),
  review_required: z.boolean(),
  source_path: z.string().min(1),
  chunk_index: z.number().int().min(0),
  metadata: z.record(z.unknown()).default({})
});

export type BrandKnowledgeRecord = z.infer<typeof BrandKnowledgeRecordSchema>;
