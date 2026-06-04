import { z } from "zod";
import { CaptionSchema } from "./content";
import { QaIssueSchema, QaStatusSchema } from "./qa";

export const ApprovalStatusSchema = z.enum(["pending", "approved", "rejected"]);
export const PublishStatusSchema = z.enum([
  "not_ready",
  "ready",
  "published",
  "failed"
]);

export const WorkflowNodeNameSchema = z.enum([
  "collect_content",
  "extract_insights",
  "writer_agent",
  "brand_agent",
  "design_agent",
  "render_agent",
  "visual_qa_agent",
  "approval_gate",
  "publishing_agent",
  "performance_collector",
  "human_review"
]);

export const WorkflowLogStatusSchema = z.enum([
  "started",
  "success",
  "error",
  "retry",
  "human_review"
]);

export const WorkflowLogEntrySchema = z.object({
  workflow_run_id: z.string().uuid(),
  node_name: WorkflowNodeNameSchema,
  input_summary: z.string().min(1),
  output_summary: z.string().min(1),
  status: WorkflowLogStatusSchema,
  error: z.string().nullable().default(null),
  duration_ms: z.number().int().min(0)
});

export type WorkflowLogEntry = z.infer<typeof WorkflowLogEntrySchema>;

export const FinalWorkflowOutputSchema = z.object({
  workflow_run_id: z.string().uuid(),
  generated_content_id: z.string().uuid(),
  design_spec_id: z.string().uuid(),
  asset: z.object({
    asset_id: z.string().uuid(),
    image_url: z.string().url(),
    file_type: z.literal("png"),
    width: z.literal(1080),
    height: z.literal(1080)
  }),
  caption: CaptionSchema,
  qa: z.object({
    status: QaStatusSchema,
    overall_score: z.number().min(0).max(10),
    issues: z.array(QaIssueSchema).default([])
  }),
  approval_status: ApprovalStatusSchema,
  publish_status: PublishStatusSchema
});

export type FinalWorkflowOutput = z.infer<typeof FinalWorkflowOutputSchema>;
