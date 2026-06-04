import React from "react";
import {
  BrandLine,
  Cta,
  Headline,
  ItemList,
  PosterShell,
  Subtitle,
  type TemplateProps
} from "./common";

export function Listicle({ spec }: TemplateProps) {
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
          <Headline spec={spec} maxWidth={850} />
          <Subtitle spec={spec} />
        </div>
        <ItemList spec={spec} />
        <Cta spec={spec} />
      </section>
    </PosterShell>
  );
}
