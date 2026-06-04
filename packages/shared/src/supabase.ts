export const requiredTableNames = [
  "sources",
  "raw_contents",
  "extracted_insights",
  "brand_knowledge",
  "generated_contents",
  "design_specs",
  "generated_assets",
  "qa_results",
  "publishing_logs",
  "performance_metrics",
  "workflow_logs"
] as const;

export const storageBucketNames = [
  "source-assets",
  "brand-assets",
  "generated-assets",
  "exports"
] as const;

export type RequiredTableName = (typeof requiredTableNames)[number];
export type StorageBucketName = (typeof storageBucketNames)[number];
