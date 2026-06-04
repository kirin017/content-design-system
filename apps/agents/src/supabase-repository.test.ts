import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import type { WorkflowLogEntry } from "@byt/shared";
import { createSupabasePipelineRepository } from "./supabase-repository";

type Row = Record<string, unknown>;
type DbResponse<T extends Row> = Promise<{
  data: T | null;
  error: { message: string } | null;
}>;

class MemorySupabaseClient {
  readonly tables = new Map<string, Row[]>();

  from<T extends Row = Row>(tableName: string) {
    return new MemoryTableQuery<T>(this.tables, tableName);
  }
}

class MemoryTableQuery<T extends Row> {
  constructor(
    private readonly tables: Map<string, Row[]>,
    private readonly tableName: string
  ) {}

  insert(row: Row) {
    return {
      select: () => ({
        single: async (): DbResponse<T> => {
          const inserted = {
            id: randomUUID(),
            ...row
          } as unknown as T;
          const rows = this.tables.get(this.tableName) ?? [];
          rows.push(inserted);
          this.tables.set(this.tableName, rows);

          return { data: inserted, error: null };
        }
      })
    };
  }

  select() {
    return {
      eq: (column: string, value: unknown) => ({
        single: async (): DbResponse<T> => {
          const row =
            this.tables
              .get(this.tableName)
              ?.find((candidate) => candidate[column] === value) ?? null;

          return {
            data: row as T | null,
            error: row ? null : { message: "row not found" }
          };
        }
      })
    };
  }
}

class FailingSupabaseClient {
  from<T extends Row = Row>() {
    return {
      insert: () => ({
        select: () => ({
          single: async (): DbResponse<T> => ({
            data: null,
            error: { message: "database unavailable" }
          })
        })
      }),
      select: () => ({
        eq: () => ({
          single: async (): DbResponse<T> => ({
            data: null,
            error: { message: "database unavailable" }
          })
        })
      })
    };
  }
}

describe("Supabase pipeline repository", () => {
  it("inserts and reads workflow runs through a Supabase-like client", async () => {
    const client = new MemorySupabaseClient();
    const repository = createSupabasePipelineRepository(client);

    const created = await repository.createWorkflowRun({
      brand_id: "byt",
      platform: "instagram",
      content_type: "checklist",
      current_node: "writer_agent",
      status: "running"
    });

    expect(created.status).toBe("success");
    if (created.status !== "success") throw new Error("expected success");

    const read = await repository.readWorkflowRun(created.data.id);

    expect(read.status).toBe("success");
    if (read.status !== "success") throw new Error("expected success");
    expect(read.data.id).toBe(created.data.id);
    expect(read.data.brand_id).toBe("byt");
  });

  it("inserts workflow logs with required trace fields", async () => {
    const client = new MemorySupabaseClient();
    const repository = createSupabasePipelineRepository(client);
    const workflowRunId = randomUUID();
    const log: WorkflowLogEntry = {
      workflow_run_id: workflowRunId,
      node_name: "writer_agent",
      input_summary: "topic=breakfast",
      output_summary: "draft generated",
      status: "success",
      error: null,
      duration_ms: 12
    };

    const result = await repository.insertWorkflowLog(log);

    expect(result.status).toBe("success");
    if (result.status !== "success") throw new Error("expected success");
    expect(result.data.workflow_run_id).toBe(workflowRunId);
  });

  it("returns structured agent errors for database failures", async () => {
    const repository = createSupabasePipelineRepository(
      new FailingSupabaseClient()
    );

    const result = await repository.createWorkflowRun({
      brand_id: "byt",
      platform: "instagram",
      content_type: "checklist",
      current_node: "writer_agent",
      status: "running"
    });

    expect(result).toMatchObject({
      status: "error",
      node: "supabase_repository",
      message: "database unavailable",
      retryable: true
    });
  });
});
