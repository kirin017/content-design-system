import { describe, expect, it } from "vitest";
import type { DesignSpec } from "@byt/shared";
import { renderDesignSpecToHtml, templateRegistry } from "./render";

const baseSpec: DesignSpec = {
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
    fontHeading: "Fraunces",
    fontBody: "Aptos",
    logoUrl: ""
  },
  content: {
    headline: "5 cach an sang lanh hon",
    subtitle: "Danh cho dan van phong ban ron",
    items: [
      "Chon bua sang gon nhe",
      "Uu tien do uong sach",
      "Lap lai thoi quen nho"
    ],
    cta: "Binh luan de nhan goi y"
  },
  visual: {
    backgroundStyle: "solid",
    decoration: "botanical",
    density: "medium"
  }
};

describe("renderer template registry", () => {
  it("maps all five approved template names to React components", () => {
    expect(Object.keys(templateRegistry).sort()).toEqual([
      "before_after",
      "framework_diagram",
      "hero_post",
      "listicle",
      "quote"
    ]);

    for (const component of Object.values(templateRegistry)) {
      expect(typeof component).toBe("function");
    }
  });
});

describe("renderDesignSpecToHtml", () => {
  it("rejects invalid specs before rendering", () => {
    expect(() =>
      renderDesignSpecToHtml({
        ...baseSpec,
        size: { width: 1200, height: 628 }
      })
    ).toThrow(/invalid design spec/i);
  });

  it("renders a 1080 root with headline and CTA as React text elements", () => {
    const html = renderDesignSpecToHtml(baseSpec);

    expect(html).toContain('data-render-root="true"');
    expect(html).toContain('data-template="listicle"');
    expect(html).toContain("width:1080px");
    expect(html).toContain("height:1080px");
    expect(html).toContain("5 cach an sang lanh hon");
    expect(html).toContain("Binh luan de nhan goi y");
  });
});
