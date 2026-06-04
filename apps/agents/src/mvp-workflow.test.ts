import { describe, expect, it } from "vitest";
import {
  FinalWorkflowOutputSchema,
  WorkflowLogEntrySchema,
  type BrandKnowledgeRecord
} from "@byt/shared";
import { runMvpWorkflow } from "./mvp-workflow";

const brandKnowledge: BrandKnowledgeRecord[] = [
  {
    title: "BYT positioning",
    content:
      "Bep Yeu Thuong dong hanh cung thoi quen an lanh, uong sach va song yeu thuong.",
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

describe("MVP workflow contract", () => {
  it("runs writer -> brand -> design -> render placeholder -> visual QA -> human review state", () => {
    const result = runMvpWorkflow({
      topic: "bua sang healthy",
      audience: "dan van phong ban ron",
      platform: "instagram",
      content_type: "checklist",
      brandKnowledge
    });

    expect(FinalWorkflowOutputSchema.safeParse(result.output).success).toBe(true);
    expect(result.output.approval_status).toBe("pending");
    expect(result.output.publish_status).toBe("not_ready");
    expect(result.output.caption.format).toBe("markdown");
    expect(result.output.asset.file_type).toBe("png");
    expect(result.output.asset.width).toBe(1080);
    expect(result.output.qa.status).toBe("pass");
    expect(result.logs.map((log) => log.node_name)).toEqual([
      "writer_agent",
      "brand_agent",
      "design_agent",
      "render_agent",
      "visual_qa_agent",
      "human_review"
    ]);

    for (const log of result.logs) {
      expect(WorkflowLogEntrySchema.safeParse(log).success).toBe(true);
    }
  });
});
