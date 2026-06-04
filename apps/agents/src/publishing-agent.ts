import type { FinalWorkflowOutput } from "@byt/shared";

export interface PublishReadiness {
  publish_status: "ready" | "not_ready";
  reasons: string[];
}

export interface PublishingDecision extends PublishReadiness {
  status: "ready" | "blocked";
  platform: string;
  generated_content_id: string;
  asset_id: string;
  external_post_id: string | null;
}

export function getPublishReadiness(output: FinalWorkflowOutput): PublishReadiness {
  const reasons: string[] = [];

  if (output.qa.status !== "pass") {
    reasons.push("qa_not_pass");
  }

  if (output.approval_status !== "approved") {
    reasons.push("approval_not_approved");
  }

  return {
    publish_status: reasons.length === 0 ? "ready" : "not_ready",
    reasons
  };
}

export function createPublishingDecision(
  output: FinalWorkflowOutput
): PublishingDecision {
  const readiness = getPublishReadiness(output);

  return {
    ...readiness,
    status: readiness.publish_status === "ready" ? "ready" : "blocked",
    platform: output.caption.platform,
    generated_content_id: output.generated_content_id,
    asset_id: output.asset.asset_id,
    external_post_id: null
  };
}
