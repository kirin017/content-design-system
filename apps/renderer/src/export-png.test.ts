import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { DesignSpec } from "@byt/shared";
import { exportDesignSpecPng } from "./export-png";

const tempRoots: string[] = [];

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

const spec: DesignSpec = {
  version: "1.0",
  platform: "instagram",
  size: {
    width: 1080,
    height: 1080
  },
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
    headline: "Bua sang lanh hon moi ngay",
    subtitle: "Goi y am ap tu Bep Yeu Thuong",
    items: [],
    cta: "Binh luan de nhan goi y"
  },
  visual: {
    backgroundStyle: "solid",
    decoration: "botanical",
    density: "medium"
  }
};

describe("exportDesignSpecPng", () => {
  it("exports a valid design spec to a PNG file", async () => {
    const root = mkdtempSync(join(tmpdir(), "byt-render-"));
    tempRoots.push(root);
    mkdirSync(join(root, "out"), { recursive: true });
    const outputPath = join(root, "out", "post.png");

    const result = await exportDesignSpecPng(spec, outputPath);
    const bytes = readFileSync(result.outputPath);

    expect(result.width).toBe(1080);
    expect(result.height).toBe(1080);
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  }, 90000);

  it("rejects invalid design specs before export", async () => {
    await expect(
      exportDesignSpecPng(
        {
          ...spec,
          size: { width: 1200, height: 628 }
        },
        join(tmpdir(), "invalid.png")
      )
    ).rejects.toThrow(/invalid design spec/i);
  });
});
