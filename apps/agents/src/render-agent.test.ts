import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { DesignSpec } from "@byt/shared";
import { runRenderAgent, type StorageClientLike } from "./render-agent";

const tempRoots: string[] = [];

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

const spec: DesignSpec = {
  version: "1.0",
  platform: "instagram",
  size: { width: 1080, height: 1080 },
  template: "hero_post",
  theme: "byt-warm",
  brand: {
    primaryColor: "#0F5132",
    accentColor: "#F59E0B",
    backgroundColor: "#FFF8EC",
    textColor: "#1F2937",
    fontHeading: "Georgia",
    fontBody: "Arial",
    logoUrl: ""
  },
  content: {
    headline: "Bua sang lanh hon",
    subtitle: "Goi y tu Bep",
    items: [],
    cta: "Binh luan de nhan goi y"
  },
  visual: {
    backgroundStyle: "solid",
    decoration: "botanical",
    density: "medium"
  }
};

class MemoryStorageClient implements StorageClientLike {
  uploads: Array<{ bucket: string; path: string; contentType: string }> = [];

  from(bucket: string) {
    return {
      upload: async (
        path: string,
        _body: Buffer,
        options: { contentType: string; upsert: boolean }
      ) => {
        this.uploads.push({ bucket, path, contentType: options.contentType });

        return { data: { path }, error: null };
      }
    };
  }
}

describe("render agent", () => {
  it("exports, uploads, and returns generated asset metadata", async () => {
    const root = mkdtempSync(join(tmpdir(), "byt-render-agent-"));
    tempRoots.push(root);
    mkdirSync(root, { recursive: true });
    const storage = new MemoryStorageClient();

    const result = await runRenderAgent({
      workflowRunId: "11111111-1111-4111-8111-111111111111",
      designSpecId: "22222222-2222-4222-8222-222222222222",
      designSpec: spec,
      outputDir: root,
      storage,
      exportPng: async (_designSpec, outputPath) => {
        writeFileSync(outputPath, Buffer.from("89504e470d0a1a0a", "hex"));

        return {
          outputPath,
          fileType: "png",
          width: 1080,
          height: 1080
        };
      }
    });

    expect(result.status).toBe("success");
    if (result.status !== "success") throw new Error("expected success");
    expect(result.data.file_type).toBe("png");
    expect(result.data.width).toBe(1080);
    expect(result.data.height).toBe(1080);
    expect(result.data.storage_bucket).toBe("generated-assets");
    expect(result.data.image_url).toMatch(/^storage:\/\/generated-assets\//u);
    expect(storage.uploads).toEqual([
      {
        bucket: "generated-assets",
        path: result.data.storage_path,
        contentType: "image/png"
      }
    ]);
  });

  it("returns a structured error before export for invalid Design Specs", async () => {
    const storage = new MemoryStorageClient();
    const result = await runRenderAgent({
      workflowRunId: "11111111-1111-4111-8111-111111111111",
      designSpecId: "22222222-2222-4222-8222-222222222222",
      designSpec: {
        ...spec,
        template: "carousel"
      },
      outputDir: tmpdir(),
      storage,
      exportPng: async () => {
        throw new Error("export should not run");
      }
    });

    expect(result).toMatchObject({
      status: "error",
      node: "render_agent",
      retryable: true
    });
    expect(storage.uploads).toHaveLength(0);
  });
});
