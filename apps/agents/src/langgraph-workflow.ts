import { randomUUID } from "node:crypto";
import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import {
  FinalWorkflowOutputSchema,
  WorkflowLogEntrySchema,
  type BrandKnowledgeRecord,
  type DesignSpec,
  type FinalWorkflowOutput,
  type QaResult,
  type WorkflowLogEntry
} from "@byt/shared";
import { type BrandReviewResult, reviewBrandContent } from "./brand-agent";
import { createDesignSpec } from "./design-agent";
import { runVisualQa } from "./visual-qa-agent";
import { generateContentDraft, type WriterOutput } from "./writer-agent";

const MvpGraphState = Annotation.Root({
  workflow_run_id: Annotation<string>({
    reducer: (_current, update) => update,
    default: () => randomUUID()
  }),
  generated_content_id: Annotation<string>({
    reducer: (_current, update) => update,
    default: () => randomUUID()
  }),
  design_spec_id: Annotation<string>({
    reducer: (_current, update) => update,
    default: () => randomUUID()
  }),
  asset_id: Annotation<string>({
    reducer: (_current, update) => update,
    default: () => randomUUID()
  }),
  topic: Annotation<string>(),
  audience: Annotation<string>(),
  platform: Annotation<string>(),
  content_type: Annotation<string>(),
  brandKnowledge: Annotation<BrandKnowledgeRecord[]>(),
  approvedInsight: Annotation<string | undefined>({
    reducer: (_current, update) => update,
    default: () => undefined
  }),
  draft: Annotation<WriterOutput | undefined>({
    reducer: (_current, update) => update,
    default: () => undefined
  }),
  brandReview: Annotation<BrandReviewResult | undefined>({
    reducer: (_current, update) => update,
    default: () => undefined
  }),
  designSpec: Annotation<DesignSpec | undefined>({
    reducer: (_current, update) => update,
    default: () => undefined
  }),
  assetUrl: Annotation<string | undefined>({
    reducer: (_current, update) => update,
    default: () => undefined
  }),
  qa: Annotation<QaResult | undefined>({
    reducer: (_current, update) => update,
    default: () => undefined
  }),
  output: Annotation<FinalWorkflowOutput | undefined>({
    reducer: (_current, update) => update,
    default: () => undefined
  }),
  logs: Annotation<WorkflowLogEntry[], WorkflowLogEntry[]>({
    reducer: (current, update) => current.concat(update),
    default: () => []
  })
});

type MvpGraphStateValue = typeof MvpGraphState.State;

export function buildMvpLangGraph() {
  return new StateGraph(MvpGraphState)
    .addNode("writer_agent", writerNode)
    .addNode("brand_agent", brandNode)
    .addNode("design_agent", designNode)
    .addNode("render_agent", renderNode)
    .addNode("visual_qa_agent", visualQaNode)
    .addNode("human_review", humanReviewNode)
    .addEdge(START, "writer_agent")
    .addEdge("writer_agent", "brand_agent")
    .addEdge("brand_agent", "design_agent")
    .addEdge("design_agent", "render_agent")
    .addEdge("render_agent", "visual_qa_agent")
    .addEdge("visual_qa_agent", "human_review")
    .addEdge("human_review", END)
    .compile();
}

function writerNode(state: MvpGraphStateValue) {
  const draft = generateContentDraft({
    topic: state.topic,
    audience: state.audience,
    platform: state.platform,
    content_type: state.content_type,
    brandKnowledge: state.brandKnowledge,
    approvedInsight: state.approvedInsight
  });

  return {
    draft,
    logs: [
      workflowLog(
        state.workflow_run_id,
        "writer_agent",
        "topic and brand knowledge",
        "draft generated"
      )
    ]
  };
}

function brandNode(state: MvpGraphStateValue) {
  if (!state.draft) {
    throw new Error("writer_agent must run before brand_agent");
  }

  const brandReview = reviewBrandContent(state.draft);

  return {
    brandReview,
    logs: [
      workflowLog(
        state.workflow_run_id,
        "brand_agent",
        "draft content",
        `brand status ${brandReview.status}`
      )
    ]
  };
}

function designNode(state: MvpGraphStateValue) {
  if (!state.draft) {
    throw new Error("writer_agent must run before design_agent");
  }

  const designSpec = createDesignSpec({ content: state.draft });

  return {
    designSpec,
    logs: [
      workflowLog(
        state.workflow_run_id,
        "design_agent",
        "brand-reviewed draft",
        `design spec ${designSpec.template}`
      )
    ]
  };
}

function renderNode(state: MvpGraphStateValue) {
  if (!state.designSpec) {
    throw new Error("design_agent must run before render_agent");
  }

  return {
    assetUrl: `https://storage.local/generated-assets/${state.asset_id}.png`,
    logs: [
      workflowLog(
        state.workflow_run_id,
        "render_agent",
        "validated design spec",
        "png asset placeholder created"
      )
    ]
  };
}

function visualQaNode(state: MvpGraphStateValue) {
  if (!state.designSpec) {
    throw new Error("design_agent must run before visual_qa_agent");
  }

  const qa = runVisualQa(state.designSpec);

  return {
    qa,
    logs: [
      workflowLog(
        state.workflow_run_id,
        "visual_qa_agent",
        "rendered asset metadata",
        `qa status ${qa.status}`
      )
    ]
  };
}

function humanReviewNode(state: MvpGraphStateValue) {
  if (!state.draft || !state.designSpec || !state.qa || !state.assetUrl) {
    throw new Error("MVP workflow cannot create output before prior nodes run");
  }

  const output = FinalWorkflowOutputSchema.parse({
    workflow_run_id: state.workflow_run_id,
    generated_content_id: state.generated_content_id,
    design_spec_id: state.design_spec_id,
    asset: {
      asset_id: state.asset_id,
      image_url: state.assetUrl,
      file_type: "png",
      width: 1080,
      height: 1080
    },
    caption: {
      format: "markdown",
      markdown: state.draft.caption_markdown,
      platform: state.draft.platform,
      content_type: state.draft.content_type
    },
    qa: {
      status: state.qa.status,
      overall_score: state.qa.overall_score,
      issues: state.qa.issues
    },
    approval_status: "pending",
    publish_status: "not_ready"
  });

  return {
    output,
    logs: [
      workflowLog(
        state.workflow_run_id,
        "human_review",
        "qa result and generated content",
        "approval pending in main app"
      )
    ]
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
