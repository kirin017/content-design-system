import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  chunkMarkdown,
  classifyBrandKnowledgeChunk,
  ingestBrandKnowledgeDirectory
} from "./ingest";

const tempRoots: string[] = [];

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe("brand knowledge ingestion", () => {
  it("turns markdown headings into traceable metadata-rich chunks", () => {
    const chunks = chunkMarkdown({
      sourcePath: "brand_knowledge/cdtet/01_positioning.md",
      markdown: [
        "# Dinh vi BYT",
        "",
        "Bep Yeu Thuong tap trung vao an lanh va cong dong.",
        "",
        "## Giong noi",
        "",
        "Am ap, thuc te, ro rang va gan voi thoi quen."
      ].join("\n")
    });

    expect(chunks).toHaveLength(2);
    expect(chunks[0]).toMatchObject({
      title: "Dinh vi BYT",
      category: "positioning",
      source_path: "brand_knowledge/cdtet/01_positioning.md",
      chunk_index: 0,
      review_required: false
    });
    expect(chunks[0]?.tags).toContain("cdtet");
    expect(chunks[1]?.title).toBe("Giong noi");
  });

  it("marks price, commission, KPI, policy, membership, and revenue chunks for review", () => {
    const classified = classifyBrandKnowledgeChunk({
      title: "Gia va chinh sach CTV",
      content:
        "Gia the thanh vien, hoa hong CTV, KPI doanh thu va chinh sach doi soat can duoc kiem tra.",
      source_path: "docs/TONG-QUAN_BEP_YEU_THUONG.md",
      chunk_index: 4
    });

    expect(classified.review_required).toBe(true);
    expect(classified.risk_level).toBeGreaterThanOrEqual(7);
    expect(classified.risk_flags).toEqual(
      expect.arrayContaining([
        "price",
        "commission",
        "kpi",
        "policy",
        "membership",
        "revenue"
      ])
    );
  });

  it("marks health-sensitive claims for review", () => {
    const classified = classifyBrandKnowledgeChunk({
      title: "Ngon ngu suc khoe",
      content:
        "Khong noi san pham co the chua benh, dieu tri benh, thay the thuoc hay giam can dam bao.",
      source_path: "AGENTS.md",
      chunk_index: 8
    });

    expect(classified.review_required).toBe(true);
    expect(classified.risk_flags).toContain("health");
    expect(classified.risk_flags).toContain("factual");
  });

  it("does not approve chunks from unknown source paths automatically", () => {
    const classified = classifyBrandKnowledgeChunk({
      title: "Thong tin moi",
      content: "Doi tac moi noi rang san pham nay dang duoc bac si khuyen dung.",
      source_path: "manual/unverified-note.md",
      chunk_index: 0
    });

    expect(classified.review_required).toBe(true);
    expect(classified.risk_flags).toContain("factual");
    expect(classified.metadata.trusted_source).toBe(false);
  });

  it("ingests markdown files recursively from a directory", () => {
    const root = mkdtempSync(join(tmpdir(), "byt-ingest-"));
    tempRoots.push(root);
    mkdirSync(join(root, "brand_knowledge", "cdtet"), { recursive: true });
    writeFileSync(
      join(root, "brand_knowledge", "cdtet", "01_positioning.md"),
      "# Dinh vi\n\nNoi dung ve BYT va CDTET.",
      "utf8"
    );

    const records = ingestBrandKnowledgeDirectory(join(root, "brand_knowledge"));

    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      title: "Dinh vi",
      category: "positioning",
      source_path: expect.stringContaining("01_positioning.md")
    });
  });
});
