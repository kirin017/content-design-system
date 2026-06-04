import React from "react";
import {
  BrandLine,
  Cta,
  Headline,
  PosterShell,
  Subtitle,
  type TemplateProps
} from "./common";

export function BeforeAfter({ spec }: TemplateProps) {
  const [before = "Truoc: thoi quen roi rac", after = "Sau: de lap lai moi ngay"] =
    spec.content.items;

  return (
    <PosterShell spec={spec}>
      <section
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          gridTemplateRows: "auto auto 1fr auto",
          gap: 34,
          height: "100%"
        }}
      >
        <BrandLine spec={spec} />
        <div style={{ display: "grid", gap: 22 }}>
          <Headline spec={spec} maxWidth={830} />
          <Subtitle spec={spec} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <Panel label="Truoc" text={before} color={spec.brand.textColor} />
          <Panel label="Sau" text={after} color={spec.brand.primaryColor} />
        </div>
        <Cta spec={spec} />
      </section>
    </PosterShell>
  );
}

function Panel({
  label,
  text,
  color
}: {
  label: string;
  text: string;
  color: string;
}) {
  return (
    <div
      style={{
        minHeight: 300,
        padding: 30,
        border: `4px solid ${color}`,
        borderRadius: 8,
        background: "rgba(255,255,255,0.7)",
        display: "grid",
        alignContent: "space-between"
      }}
    >
      <div style={{ fontSize: 24, fontWeight: 900, color }}>{label}</div>
      <div style={{ fontSize: 36, lineHeight: 1.12, fontWeight: 800, color }}>
        {text}
      </div>
    </div>
  );
}
