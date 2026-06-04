import { randomUUID } from "node:crypto";
import {
  FinalWorkflowOutputSchema,
  WorkflowLogEntrySchema,
  type BrandKnowledgeRecord,
  type FinalWorkflowOutput,
  type WorkflowLogEntry
} from "@byt/shared";
import { reviewBrandContent } from "./brand-agent";
import { createDesignSpec } from "./design-agent";
import { runVisualQa } from "./visual-qa-agent";
import { generateContentDraft } from "./writer-agent";

interface MvpWorkflowInput {
  topic: string;
  audience: string;
  platform: string;
  content_type: string;
  brandKnowledge: BrandKnowledgeRecord[];
  approvedInsight?: string;
}

export interface MvpWorkflowResult {
  output: FinalWorkflowOutput;
  logs: WorkflowLogEntry[];
}

export function runMvpWorkflow(input: MvpWorkflowInput): MvpWorkflowResult {
  const workflowRunId = randomUUID();
  const generatedContentId = randomUUID();
  const designSpecId = randomUUID();
  const assetId = randomUUID();
  const logs: WorkflowLogEntry[] = [];

  const draft = generateContentDraft(input);
  logs.push(
    workflowLog(workflowRunId, "writer_agent", "topic and brand knowledge", "draft generated")
  );

  const brandReview = reviewBrandContent(draft);
  logs.push(
    workflowLog(
      workflowRunId,
      "brand_agent",
      "draft content",
      `brand status ${brandReview.status}`
    )
  );

  const designSpec = createDesignSpec({ content: draft });
  logs.push(
    workflowLog(
      workflowRunId,
      "design_agent",
      "brand-safe draft",
      `design spec ${designSpec.template}`
    )
  );

  const imageUrl = `https://storage.local/generated-assets/${assetId}.png`;
  logs.push(
    workflowLog(
      workflowRunId,
      "render_agent",
      "validated design spec",
      "png asset placeholder created"
    )
  );

  const qa = runVisualQa(designSpec);
  logs.push(
    workflowLog(
      workflowRunId,
      "visual_qa_agent",
      "rendered asset metadata",
      `qa status ${qa.status}`
    )
  );

  logs.push(
    workflowLog(
      workflowRunId,
      "human_review",
      "qa result and generated content",
      "approval pending in main app"
    )
  );

  const output = FinalWorkflowOutputSchema.parse({
    workflow_run_id: workflowRunId,
    generated_content_id: generatedContentId,
    design_spec_id: designSpecId,
    asset: {
      asset_id: assetId,
      image_url: imageUrl,
      file_type: "png",
      width: 1080,
      height: 1080
    },
    caption: {
      format: "markdown",
      markdown: draft.caption_markdown,
      platform: draft.platform,
      content_type: draft.content_type
    },
    qa: {
      status: qa.status,
      overall_score: qa.overall_score,
      issues: qa.issues
    },
    approval_status: "pending",
    publish_status: "not_ready"
  });

  return {
    output,
    logs
  };
}

function workflowLog(
  workflowRunId: string,
  nodeName: WorkflowLogEntry["node_name"],
  inputSummary: string,
  outputSummary: string
): WorkflowLogEntry {
  return WorkflowLogEntrySchema.parse({
    workflow_run_id: workflowRunId,
    node_name: nodeName,
    input_summary: inputSummary,
    output_summary: outputSummary,
    status: "success",
    error: null,
    duration_ms: 1
  });
}
