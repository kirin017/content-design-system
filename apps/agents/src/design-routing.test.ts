import { describe, expect, it } from "vitest";
import { DesignSpecSchema } from "@byt/shared";
import { createDesignSpec } from "./design-agent";
import { runVisualQa } from "./visual-qa-agent";
import { routeAfterBrandCheck, routeAfterVisualQa } from "./workflow-routing";

const content = {
  headline: "5 cach an sang lanh hon",
  body: "Goi y thuc te cho dan van phong ban ron.",
  cta: "Binh luan de nhan goi y",
  platform: "instagram",
  content_type: "checklist",
  language: "vi",
  risk_score: 0,
  risk_flags: []
};

describe("design agent", () => {
  it("selects templates from content type and returns a valid JSON Design Spec", () => {
    const spec = createDesignSpec({
      content,
      brand: {
        primaryColor: "#0F5132",
        accentColor: "#F59E0B",
        backgroundColor: "#FFF8EC",
        textColor: "#1F2937",
        fontHeading: "Inter",
        fontBody: "Inter",
        logoUrl: ""
      }
    });

    expect(spec.template).toBe("listicle");
    expect(DesignSpecSchema.safeParse(spec).success).toBe(true);
  });
});

describe("visual QA agent", () => {
  it("scores a readable 1080 design as pass", () => {
    const spec = createDesignSpec({ content });
    const qa = runVisualQa(spec);

    expect(qa.status).toBe("pass");
    expect(qa.overall_score).toBeGreaterThanOrEqual(8);
  });

  it("requests design retry for long headlines with otherwise usable layouts", () => {
    const spec = createDesignSpec({
      content: {
        ...content,
        headline:
          "Mot bua sang qua dai voi rat nhieu loi hua khien nguoi xem kho doc tren anh vuong"
      }
    });
    const qa = runVisualQa(spec);

    expect(qa.status).toBe("retry_design");
    expect(qa.issues.map((issue) => issue.code)).toContain("headline_too_long");
  });
});

describe("workflow routing", () => {
  it("routes brand pass, revise, and risk states with retry limits", () => {
    expect(
      routeAfterBrandCheck({ status: "pass", writerRetryCount: 0 })
    ).toBe("design_agent");
    expect(
      routeAfterBrandCheck({ status: "revise", writerRetryCount: 1 })
    ).toBe("writer_agent");
    expect(
      routeAfterBrandCheck({ status: "revise", writerRetryCount: 2 })
    ).toBe("human_review");
    expect(
      routeAfterBrandCheck({ status: "human_review", writerRetryCount: 0 })
    ).toBe("human_review");
  });

  it("routes visual QA pass, retry, and fail states with retry limits", () => {
    expect(routeAfterVisualQa({ status: "pass", designRetryCount: 0 })).toBe(
      "approval_gate"
    );
    expect(
      routeAfterVisualQa({ status: "retry_design", designRetryCount: 2 })
    ).toBe("design_agent");
    expect(
      routeAfterVisualQa({ status: "retry_design", designRetryCount: 3 })
    ).toBe("human_review");
    expect(
      routeAfterVisualQa({ status: "human_review", designRetryCount: 0 })
    ).toBe("human_review");
  });
});
