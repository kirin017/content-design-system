import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import puppeteer, { type Browser } from "puppeteer";
import { DesignSpecSchema, type DesignSpec } from "@byt/shared";
import { renderDesignSpecToHtml } from "./render";

export interface PngExportResult {
  outputPath: string;
  fileType: "png";
  width: 1080;
  height: 1080;
}

export async function exportDesignSpecPng(
  spec: unknown,
  outputPath: string
): Promise<PngExportResult> {
  const parsed = parseSpecBeforeBrowserLaunch(spec);
  let browser: Browser | undefined;

  await mkdir(dirname(outputPath), { recursive: true });

  try {
    browser = await puppeteer.launch({
      headless: true
    });
    const page = await browser.newPage();

    await page.setViewport({
      width: parsed.size.width,
      height: parsed.size.height,
      deviceScaleFactor: 1
    });
    await page.setContent(createHtmlDocument(parsed), {
      waitUntil: "load"
    });
    await page.screenshot({
      path: outputPath,
      type: "png",
      clip: {
        x: 0,
        y: 0,
        width: parsed.size.width,
        height: parsed.size.height
      }
    });

    return {
      outputPath,
      fileType: "png",
      width: 1080,
      height: 1080
    };
  } finally {
    await browser?.close();
  }
}

function parseSpecBeforeBrowserLaunch(spec: unknown): DesignSpec {
  const result = DesignSpecSchema.safeParse(spec);

  if (!result.success) {
    throw new Error(`Invalid Design Spec: ${result.error.message}`);
  }

  return result.data;
}

function createHtmlDocument(spec: DesignSpec): string {
  return [
    "<!doctype html>",
    '<html lang="vi">',
    "<head>",
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=1080,height=1080,initial-scale=1" />',
    "<style>",
    "html,body{margin:0;width:1080px;height:1080px;overflow:hidden;background:#fff;}",
    "*{box-sizing:border-box;}",
    "</style>",
    "</head>",
    "<body>",
    renderDesignSpecToHtml(spec),
    "</body>",
    "</html>"
  ].join("");
}
