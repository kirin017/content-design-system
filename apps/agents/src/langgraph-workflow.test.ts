import { describe, expect, it } from "vitest";
import {
  FinalWorkflowOutputSchema,
  type BrandKnowledgeRecord
} from "@byt/shared";
import { buildMvpLangGraph } from "./langgraph-workflow";

const brandKnowledge: BrandKnowledgeRecord[] = [
  {
    title: "BYT positioning",
    content:
      "Bep Yeu Thuong tao noi dung am ap, thuc te, ban hang vua du va an toan.",
    category: "positioning",
    tags: ["byt", "positioning"],
    risk_level: 2,
    risk_flags: [],
    review_required: false,
    source_path: "AGENTS.md",
    chunk_index: 0,
    metadata: { trusted_source: true }
  }
];

describe("MVP LangGraph workflow", () => {
  it("runs MVP nodes and returns the main app output contract", async () => {
    const graph = buildMvpLangGraph();
    const state = await graph.invoke({
      topic: "bua sang healthy",
      audience: "dan van phong",
      platform: "instagram",
      content_type: "checklist",
      brandKnowledge,
      logs: []
    });

    expect(FinalWorkflowOutputSchema.safeParse(state.output).success).toBe(true);
    expect(state.output?.approval_status).toBe("pending");
    expect(state.output?.publish_status).toBe("not_ready");
    expect(state.logs.map((log) => log.node_name)).toEqual([
      "writer_agent",
      "brand_agent",
      "design_agent",
      "render_agent",
      "visual_qa_agent",
      "human_review"
    ]);
  });
});
