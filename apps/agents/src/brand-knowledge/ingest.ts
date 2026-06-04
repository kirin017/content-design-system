import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import {
  BrandKnowledgeRecordSchema,
  type BrandKnowledgeRecord,
  type RiskFlag
} from "@byt/shared";

export interface RawMarkdownInput {
  sourcePath: string;
  markdown: string;
}

export interface RawChunkInput {
  title: string;
  content: string;
  source_path: string;
  chunk_index: number;
}

interface HeadingChunk {
  title: string;
  contentLines: string[];
}

export function chunkMarkdown(input: RawMarkdownInput): BrandKnowledgeRecord[] {
  const chunks: HeadingChunk[] = [];
  let current: HeadingChunk | null = null;

  for (const line of input.markdown.split(/\r?\n/u)) {
    const heading = /^(#{1,3})\s+(.+?)\s*$/u.exec(line);

    if (heading) {
      if (current) {
        chunks.push(current);
      }

      current = {
        title: heading[2] ?? fallbackTitle(input.sourcePath),
        contentLines: []
      };
      continue;
    }

    if (!current) {
      current = {
        title: fallbackTitle(input.sourcePath),
        contentLines: []
      };
    }

    current.contentLines.push(line);
  }

  if (current) {
    chunks.push(current);
  }

  return chunks
    .map((chunk, index) =>
      classifyBrandKnowledgeChunk({
        title: chunk.title.trim(),
        content: normalizeChunkContent(chunk),
        source_path: input.sourcePath,
        chunk_index: index
      })
    )
    .filter((record) => record.content.length > 0);
}

export function classifyBrandKnowledgeChunk(
  input: RawChunkInput
): BrandKnowledgeRecord {
  const combined = normalizeText(`${input.title} ${input.content}`);
  const trustedSource = isTrustedSourcePath(input.source_path);
  const riskFlags = collectRiskFlags(combined, trustedSource);
  const riskLevel = calculateRiskLevel(combined, riskFlags, trustedSource);

  return BrandKnowledgeRecordSchema.parse({
    title: input.title,
    content: input.content.trim() || input.title,
    category: inferCategory(input.source_path, input.title),
    tags: inferTags(input.source_path, input.title, riskFlags),
    risk_level: riskLevel,
    risk_flags: riskFlags,
    review_required: riskLevel > 6 || !trustedSource,
    source_path: input.source_path,
    chunk_index: input.chunk_index,
    metadata: {
      trusted_source: trustedSource,
      ingestion_method: "markdown_heading_chunk"
    }
  });
}

export function ingestBrandKnowledgeDirectory(rootDir: string): BrandKnowledgeRecord[] {
  return listMarkdownFiles(rootDir).flatMap((filePath) =>
    chunkMarkdown({
      sourcePath: filePath,
      markdown: readFileSync(filePath, "utf8")
    })
  );
}

function normalizeChunkContent(chunk: HeadingChunk): string {
  return chunk.contentLines.join("\n").trim();
}

function fallbackTitle(sourcePath: string): string {
  return basename(sourcePath).replace(/\.md$/iu, "").replace(/[_-]+/gu, " ");
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function isTrustedSourcePath(sourcePath: string): boolean {
  const normalizedPath = sourcePath.replace(/\\/gu, "/").toLowerCase();

  return (
    normalizedPath === "agents.md" ||
    normalizedPath.endsWith("/agents.md") ||
    normalizedPath.startsWith("docs/") ||
    normalizedPath.includes("/docs/") ||
    normalizedPath.startsWith("brand_knowledge/") ||
    normalizedPath.includes("/brand_knowledge/")
  );
}

function collectRiskFlags(text: string, trustedSource: boolean): RiskFlag[] {
  const flags = new Set<RiskFlag>();

  if (/\b(gia|gia tien|gia the|gia niem yet|uu dai|voucher)\b/u.test(text)) {
    flags.add("price");
  }

  if (/\b(hoa hong|commission|affiliate)\b/u.test(text)) {
    flags.add("commission");
  }

  if (/\b(kpi|doanh thu|thu nhap|10tr|20tr|revenue)\b/u.test(text)) {
    flags.add("kpi");
    flags.add("revenue");
  }

  if (/\b(chinh sach|quy dinh|doi soat|quyen loi|dieu kien|vi pham)\b/u.test(text)) {
    flags.add("policy");
  }

  if (/\b(membership|thanh vien|the thanh vien)\b/u.test(text)) {
    flags.add("membership");
  }

  if (
    /\b(suc khoe|dinh duong|chua benh|dieu tri|benh|thuoc|giam can|bac si|doctor|100 phan tram|100%)\b/u.test(
      text
    )
  ) {
    flags.add("health");
    flags.add("nutrition");
    flags.add("factual");
  }

  if (/\b(ban quyen|copyright|source permission|quyen su dung hinh anh)\b/u.test(text)) {
    flags.add("copyright");
    flags.add("source_permission");
  }

  if (!trustedSource) {
    flags.add("factual");
  }

  return [...flags].sort();
}

function calculateRiskLevel(
  text: string,
  riskFlags: RiskFlag[],
  trustedSource: boolean
): number {
  if (!trustedSource) {
    return 8;
  }

  if (/\b(chua benh|dieu tri|thay the thuoc|bac si|doctor|100%)\b/u.test(text)) {
    return 9;
  }

  if (riskFlags.length > 0) {
    return 7;
  }

  return 2;
}

function inferCategory(sourcePath: string, title: string): string {
  const normalized = normalizeText(`${sourcePath} ${title}`);

  if (normalized.includes("01_positioning") || normalized.includes("dinh vi")) {
    return "positioning";
  }

  if (normalized.includes("02_tone") || normalized.includes("giong noi")) {
    return "tone_of_voice";
  }

  if (normalized.includes("03_customer_pain")) {
    return "customer_pain";
  }

  if (normalized.includes("04_customer_goal")) {
    return "customer_goal";
  }

  if (normalized.includes("05_objection")) {
    return "objection";
  }

  if (normalized.includes("06_framework")) {
    return "framework";
  }

  if (normalized.includes("07_case_study")) {
    return "case_study";
  }

  if (normalized.includes("08_good_content_example")) {
    return "content_example";
  }

  if (normalized.includes("cdtet")) {
    return "cdtet_content";
  }

  if (normalized.includes("bep_yeu_thuong") || normalized.includes("byt")) {
    return "byt_overview";
  }

  if (normalized.includes("supabase")) {
    return "database";
  }

  if (normalized.includes("langgraph")) {
    return "workflow";
  }

  if (normalized.includes("design")) {
    return "design";
  }

  return "general";
}

function inferTags(
  sourcePath: string,
  title: string,
  riskFlags: RiskFlag[]
): string[] {
  const normalized = normalizeText(`${sourcePath} ${title}`);
  const tags = new Set<string>();

  if (normalized.includes("cdtet")) tags.add("cdtet");
  if (normalized.includes("brand_knowledge")) tags.add("brand_knowledge");
  if (normalized.includes("template")) tags.add("template");
  if (normalized.includes("bep") || normalized.includes("byt")) tags.add("byt");
  if (normalized.includes("docs")) tags.add("docs");

  for (const flag of riskFlags) {
    tags.add(flag);
  }

  if (tags.size === 0) {
    tags.add("general");
  }

  return [...tags].sort();
}

function listMarkdownFiles(rootDir: string): string[] {
  const entries = readdirSync(rootDir);
  const files: string[] = [];

  for (const entry of entries) {
    const filePath = join(rootDir, entry);
    const stat = statSync(filePath);

    if (stat.isDirectory()) {
      files.push(...listMarkdownFiles(filePath));
      continue;
    }

    if (entry.toLowerCase().endsWith(".md")) {
      files.push(filePath);
    }
  }

  return files.sort();
}
