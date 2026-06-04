import React from "react";
import { BrandLine, Cta, PosterShell, Subtitle, type TemplateProps } from "./common";

export function Quote({ spec }: TemplateProps) {
  return (
    <PosterShell spec={spec}>
      <section
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          gridTemplateRows: "auto 1fr auto",
          gap: 44,
          height: "100%"
        }}
      >
        <BrandLine spec={spec} />
        <blockquote
          style={{
            margin: 0,
            alignSelf: "center",
            maxWidth: 850,
            fontFamily: spec.brand.fontHeading,
            fontSize: 72,
            lineHeight: 1.02,
            fontWeight: 850,
            color: spec.brand.primaryColor
          }}
        >
          {spec.content.headline}
          <div style={{ marginTop: 34 }}>
            <Subtitle spec={spec} />
          </div>
        </blockquote>
        <Cta spec={spec} />
      </section>
    </PosterShell>
  );
}
