import type { BrandReviewStatus } from "./brand-agent";
import type { QaStatus } from "@byt/shared";

type BrandRoute = "design_agent" | "writer_agent" | "human_review";
type VisualQaRoute = "approval_gate" | "design_agent" | "human_review";

const writerRetryLimit = 2;
const designRetryLimit = 3;

export function routeAfterBrandCheck(input: {
  status: BrandReviewStatus;
  writerRetryCount: number;
}): BrandRoute {
  if (input.status === "pass") {
    return "design_agent";
  }

  if (input.status === "revise" && input.writerRetryCount < writerRetryLimit) {
    return "writer_agent";
  }

  return "human_review";
}

export function routeAfterVisualQa(input: {
  status: QaStatus;
  designRetryCount: number;
}): VisualQaRoute {
  if (input.status === "pass") {
    return "approval_gate";
  }

  if (
    input.status === "retry_design" &&
    input.designRetryCount < designRetryLimit
  ) {
    return "design_agent";
  }

  return "human_review";
}
