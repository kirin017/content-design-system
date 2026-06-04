import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  AgentErrorSchema,
  DesignSpecSchema,
  type AgentError,
  type DesignSpec
} from "@byt/shared";

export interface PngExporterResult {
  outputPath: string;
  fileType: "png";
  width: 1080;
  height: 1080;
}

export type PngExporter = (
  designSpec: DesignSpec,
  outputPath: string
) => Promise<PngExporterResult>;

interface StorageUploadResponse {
  data: { path: string } | null;
  error: { message: string } | null;
}

export interface StorageClientLike {
  from(bucket: string): {
    upload(
      path: string,
      body: Buffer,
      options: { contentType: string; upsert: boolean }
    ): Promise<StorageUploadResponse>;
  };
}

export interface RenderAgentInput {
  workflowRunId: string;
  designSpecId: string;
  designSpec: unknown;
  outputDir: string;
  storage: StorageClientLike;
  exportPng: PngExporter;
}

export interface GeneratedAssetMetadata extends Record<string, unknown> {
  id: string;
  workflow_run_id: string;
  design_spec_id: string;
  image_url: string;
  storage_bucket: "generated-assets";
  storage_path: string;
  file_type: "png";
  width: 1080;
  height: 1080;
  status: "uploaded";
}

export type RenderAgentResult =
  | {
      status: "success";
      data: GeneratedAssetMetadata;
    }
  | AgentError;

export async function runRenderAgent(
  input: RenderAgentInput
): Promise<RenderAgentResult> {
  const parsed = DesignSpecSchema.safeParse(input.designSpec);

  if (!parsed.success) {
    return renderError("Invalid Design Spec.", input);
  }

  const assetId = randomUUID();
  const bucket = "generated-assets";
  const storagePath = `${input.workflowRunId}/${input.designSpecId}/${assetId}.png`;
  const outputPath = join(input.outputDir, `${assetId}.png`);

  try {
    const exported = await input.exportPng(parsed.data, outputPath);
    const png = await readFile(exported.outputPath);
    const upload = await input.storage.from(bucket).upload(storagePath, png, {
      contentType: "image/png",
      upsert: false
    });

    if (upload.error || !upload.data) {
      return renderError(upload.error?.message ?? "Storage upload failed.", input);
    }

    return {
      status: "success",
      data: {
        id: assetId,
        workflow_run_id: input.workflowRunId,
        design_spec_id: input.designSpecId,
        image_url: `storage://${bucket}/${upload.data.path}`,
        storage_bucket: bucket,
        storage_path: upload.data.path,
        file_type: "png",
        width: exported.width,
        height: exported.height,
        status: "uploaded"
      }
    };
  } catch (error) {
    return renderError(error instanceof Error ? error.message : "Render failed.", input);
  }
}

function renderError(message: string, input: RenderAgentInput): AgentError {
  return AgentErrorSchema.parse({
    status: "error",
    node: "render_agent",
    message,
    retryable: true,
    relevant_ids: {
      workflow_run_id: input.workflowRunId,
      design_spec_id: input.designSpecId
    }
  });
}
