import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { requiredTableNames, storageBucketNames } from "./index";

const migrationPath = resolve(
  process.cwd(),
  "supabase/migrations/202606040001_mvp_foundation.sql"
);

function readMigration(): string {
  return readFileSync(migrationPath, "utf8").replace(/\s+/g, " ").toLowerCase();
}

describe("Supabase MVP foundation migration", () => {
  it("creates every required table plus workflow_runs", () => {
    const sql = readMigration();

    for (const tableName of [...requiredTableNames, "workflow_runs"]) {
      expect(sql).toContain(`create table if not exists public.${tableName}`);
    }
  });

  it("enables row level security for every public workflow table", () => {
    const sql = readMigration();

    for (const tableName of [...requiredTableNames, "workflow_runs"]) {
      expect(sql).toContain(
        `alter table public.${tableName} enable row level security`
      );
    }
  });

  it("creates the expected storage buckets", () => {
    const sql = readMigration();

    for (const bucketName of storageBucketNames) {
      expect(sql).toContain(`'${bucketName}'`);
    }
  });

  it("indexes foreign keys and workflow status columns", () => {
    const sql = readMigration();
    const expectedIndexes = [
      "idx_raw_contents_source_id",
      "idx_extracted_insights_raw_content_id",
      "idx_generated_contents_insight_id",
      "idx_design_specs_generated_content_id",
      "idx_generated_assets_design_spec_id",
      "idx_qa_results_asset_id",
      "idx_publishing_logs_generated_content_id",
      "idx_publishing_logs_asset_id",
      "idx_performance_metrics_publishing_log_id",
      "idx_workflow_logs_workflow_run_id",
      "idx_workflow_runs_status",
      "idx_generated_contents_status",
      "idx_design_specs_status"
    ];

    for (const indexName of expectedIndexes) {
      expect(sql).toContain(`create index if not exists ${indexName}`);
    }
  });

  it("stores the workflow log fields required by AGENTS.md", () => {
    const sql = readMigration();

    expect(sql).toContain("workflow_run_id uuid not null");
    expect(sql).toContain("node_name text not null");
    expect(sql).toContain("input_summary text not null");
    expect(sql).toContain("output_summary text not null");
    expect(sql).toContain("status text not null");
    expect(sql).toContain("error text");
    expect(sql).toContain("duration_ms integer not null");
  });

  it("tracks review, approval, publishing, and final output traceability", () => {
    const sql = readMigration();

    expect(sql).toContain("approval_status text not null default 'pending'");
    expect(sql).toContain("publish_status text not null default 'not_ready'");
    expect(sql).toContain("review_required boolean not null default false");
    expect(sql).toContain("risk_flags text[] not null default '{}'");
    expect(sql).toContain("generated_content_id uuid references public.generated_contents(id)");
    expect(sql).toContain("design_spec_id uuid references public.design_specs(id)");
    expect(sql).toContain("asset_id uuid references public.generated_assets(id)");
  });
});
