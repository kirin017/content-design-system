import {
  AgentErrorSchema,
  WorkflowLogEntrySchema,
  type AgentError,
  type WorkflowLogEntry
} from "@byt/shared";

type DbRow = Record<string, unknown>;

interface DbError {
  message: string;
}

interface DbSingleResponse<T extends DbRow> {
  data: T | null;
  error: DbError | null;
}

interface InsertSingleBuilder<T extends DbRow> {
  select(columns?: string): {
    single(): Promise<DbSingleResponse<T>>;
  };
}

interface SelectSingleBuilder<T extends DbRow> {
  eq(column: string, value: unknown): {
    single(): Promise<DbSingleResponse<T>>;
  };
}

interface SupabaseTableClient<T extends DbRow> {
  insert(row: DbRow): InsertSingleBuilder<T>;
  select(columns?: string): SelectSingleBuilder<T>;
}

export interface SupabaseClientLike {
  from<T extends DbRow = DbRow>(tableName: string): SupabaseTableClient<T>;
}

export type RepositoryResult<T extends DbRow> =
  | {
      status: "success";
      data: T;
    }
  | AgentError;

export interface WorkflowRunRow extends DbRow {
  id: string;
  brand_id: string;
  platform: string;
  content_type: string | null;
  current_node: string;
  status: string;
}

export interface WorkflowRunInsert extends DbRow {
  brand_id: string;
  platform: string;
  content_type?: string | null;
  current_node: string;
  status: string;
}

export interface WorkflowLogRow extends DbRow {
  id: string;
  workflow_run_id: string;
  node_name: string;
  input_summary: string;
  output_summary: string;
  status: string;
  error: string | null;
  duration_ms: number;
}

export interface SupabasePipelineRepository {
  createWorkflowRun(
    row: WorkflowRunInsert
  ): Promise<RepositoryResult<WorkflowRunRow>>;
  readWorkflowRun(id: string): Promise<RepositoryResult<WorkflowRunRow>>;
  insertWorkflowLog(
    log: WorkflowLogEntry
  ): Promise<RepositoryResult<WorkflowLogRow>>;
}

export function createSupabasePipelineRepository(
  client: SupabaseClientLike
): SupabasePipelineRepository {
  return {
    async createWorkflowRun(row) {
      const response = await client
        .from<WorkflowRunRow>("workflow_runs")
        .insert(row)
        .select("*")
        .single();

      return toRepositoryResult("workflow_runs", response);
    },

    async readWorkflowRun(id) {
      const response = await client
        .from<WorkflowRunRow>("workflow_runs")
        .select("*")
        .eq("id", id)
        .single();

      return toRepositoryResult("workflow_runs", response);
    },

    async insertWorkflowLog(log) {
      const parsed = WorkflowLogEntrySchema.parse(log);
      const response = await client
        .from<WorkflowLogRow>("workflow_logs")
        .insert(parsed)
        .select("*")
        .single();

      return toRepositoryResult("workflow_logs", response);
    }
  };
}

function toRepositoryResult<T extends DbRow>(
  tableName: string,
  response: DbSingleResponse<T>
): RepositoryResult<T> {
  if (response.error || !response.data) {
    return AgentErrorSchema.parse({
      status: "error",
      node: "supabase_repository",
      message: response.error?.message ?? "No data returned from Supabase.",
      retryable: true,
      relevant_ids: {
        table: tableName
      }
    });
  }

  return {
    status: "success",
    data: response.data
  };
}
