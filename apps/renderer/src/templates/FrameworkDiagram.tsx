import React from "react";
import {
  BrandLine,
  Cta,
  Headline,
  PosterShell,
  Subtitle,
  type TemplateProps
} from "./common";

export function FrameworkDiagram({ spec }: TemplateProps) {
  const steps =
    spec.content.items.length > 0
      ? spec.content.items
      : ["San pham", "Membership", "Cong dong"];

  return (
    <PosterShell spec={spec}>
      <section
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          gridTemplateRows: "auto auto 1fr auto",
          gap: 32,
          height: "100%"
        }}
      >
        <BrandLine spec={spec} />
        <div style={{ display: "grid", gap: 20 }}>
          <Headline spec={spec} maxWidth={850} />
          <Subtitle spec={spec} />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.min(steps.length, 3)}, 1fr)`,
            gap: 20,
            alignItems: "center"
          }}
        >
          {steps.slice(0, 3).map((step, index) => (
            <div
              key={step}
              style={{
                minHeight: 210,
                padding: 24,
                borderRadius: 8,
                border: `4px solid ${spec.brand.primaryColor}`,
                background:
                  index === 1 ? spec.brand.accentColor : "rgba(255,255,255,0.75)",
                display: "grid",
                alignContent: "center",
                gap: 14,
                textAlign: "center"
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 900 }}>0{index + 1}</div>
              <div style={{ fontSize: 30, lineHeight: 1.12, fontWeight: 850 }}>
                {step}
              </div>
            </div>
          ))}
        </div>
        <Cta spec={spec} />
      </section>
    </PosterShell>
  );
}
