import React from "react";
import {
  BrandLine,
  Cta,
  Headline,
  PosterShell,
  Subtitle,
  type TemplateProps
} from "./common";

export function HeroPost({ spec }: TemplateProps) {
  return (
    <PosterShell spec={spec}>
      <div style={{ display: "grid", gap: 52, position: "relative", zIndex: 1 }}>
        <BrandLine spec={spec} />
        <div style={{ display: "grid", gap: 30, paddingTop: 88 }}>
          <Headline spec={spec} maxWidth={820} />
          <Subtitle spec={spec} maxWidth={760} />
        </div>
        <div style={{ position: "absolute", left: 0, bottom: -210 }}>
          <Cta spec={spec} />
        </div>
      </div>
    </PosterShell>
  );
}
