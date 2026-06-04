import { describe, expect, it } from "vitest";
import {
  DesignSpecSchema,
  countHeadlineWords,
  hasLongHeadline,
  selectTemplateForContentType
} from "./index";

const validSpec = {
  version: "1.0",
  platform: "instagram",
  size: {
    width: 1080,
    height: 1080
  },
  template: "listicle",
  theme: "byt-warm",
  brand: {
    primaryColor: "#0F5132",
    accentColor: "#F59E0B",
    backgroundColor: "#FFF8EC",
    textColor: "#1F2937",
    fontHeading: "Inter",
    fontBody: "Inter",
    logoUrl: "https://assets.example.com/byt-logo.png"
  },
  content: {
    headline: "5 cach an sang lanh hon",
    subtitle: "Danh cho dan van phong ban ron",
    items: [
      "Chuan bi tu toi hom truoc",
      "Uu tien do uong sach",
      "Giu bua sang gon nhe"
    ],
    cta: "Binh luan de nhan goi y"
  },
  visual: {
    backgroundStyle: "solid",
    decoration: "leaf",
    density: "medium"
  }
};

describe("DesignSpecSchema", () => {
  it("accepts a valid 1080 square BYT design spec", () => {
    const parsed = DesignSpecSchema.parse(validSpec);

    expect(parsed.size).toEqual({ width: 1080, height: 1080 });
    expect(parsed.template).toBe("listicle");
  });

  it("rejects a template outside the approved MVP enum", () => {
    const result = DesignSpecSchema.safeParse({
      ...validSpec,
      template: "carousel"
    });

    expect(result.success).toBe(false);
  });

  it("rejects non-1080x1080 dimensions for MVP output", () => {
    const result = DesignSpecSchema.safeParse({
      ...validSpec,
      size: {
        width: 1200,
        height: 628
      }
    });

    expect(result.success).toBe(false);
  });
});

describe("headline helpers", () => {
  it("counts words in Vietnamese and ASCII headlines", () => {
    expect(countHeadlineWords("An lanh hon moi ngay")).toBe(5);
    expect(countHeadlineWords("An lanh - uong sach - song yeu thuong")).toBe(7);
  });

  it("flags headlines longer than fourteen words", () => {
    expect(
      hasLongHeadline(
        "Mot buoi sang gon nhe giup ban bat dau ngay moi voi thoi quen lanh hon"
      )
    ).toBe(true);
    expect(hasLongHeadline("Bua sang gon nhe cho ngay ban ron")).toBe(false);
  });
});

describe("template selection", () => {
  it.each([
    ["checklist", "listicle"],
    ["tips", "listicle"],
    ["case_study", "before_after"],
    ["opinion", "quote"],
    ["framework", "framework_diagram"],
    ["announcement", "hero_post"],
    ["membership", "hero_post"]
  ] as const)("maps %s content to %s", (contentType, expectedTemplate) => {
    expect(selectTemplateForContentType(contentType)).toBe(expectedTemplate);
  });
});
