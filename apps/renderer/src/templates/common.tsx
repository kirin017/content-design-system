import React, { type CSSProperties, type PropsWithChildren } from "react";
import type { DesignSpec } from "@byt/shared";

export interface TemplateProps {
  spec: DesignSpec;
}

export function PosterShell({
  spec,
  children
}: PropsWithChildren<TemplateProps>) {
  const style: CSSProperties = {
    width: spec.size.width,
    height: spec.size.height,
    position: "relative",
    overflow: "hidden",
    boxSizing: "border-box",
    padding: 76,
    background: spec.brand.backgroundColor,
    color: spec.brand.textColor,
    fontFamily: spec.brand.fontBody,
    border: `18px solid ${spec.brand.primaryColor}`
  };

  return (
    <main data-render-root="true" data-template={spec.template} style={style}>
      <BotanicalAccent spec={spec} />
      {children}
    </main>
  );
}

export function BrandLine({ spec }: TemplateProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        fontSize: 28,
        fontWeight: 700,
        color: spec.brand.primaryColor
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 44,
          height: 44,
          borderRadius: 999,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          background: spec.brand.primaryColor,
          color: spec.brand.backgroundColor,
          fontFamily: spec.brand.fontHeading
        }}
      >
        B
      </span>
      <span>Bep Yeu Thuong</span>
    </div>
  );
}

export function Headline({
  spec,
  maxWidth = 820
}: TemplateProps & { maxWidth?: number }) {
  return (
    <h1
      style={{
        maxWidth,
        margin: 0,
        color: spec.brand.primaryColor,
        fontFamily: spec.brand.fontHeading,
        fontSize: 76,
        lineHeight: 0.96,
        fontWeight: 850,
        letterSpacing: 0
      }}
    >
      {spec.content.headline}
    </h1>
  );
}

export function Subtitle({
  spec,
  maxWidth = 760
}: TemplateProps & { maxWidth?: number }) {
  if (!spec.content.subtitle) {
    return null;
  }

  return (
    <p
      style={{
        maxWidth,
        margin: 0,
        color: spec.brand.textColor,
        fontSize: 34,
        lineHeight: 1.22,
        fontWeight: 500
      }}
    >
      {spec.content.subtitle}
    </p>
  );
}

export function Cta({ spec }: TemplateProps) {
  if (!spec.content.cta) {
    return null;
  }

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        minHeight: 74,
        padding: "0 30px",
        borderRadius: 999,
        background: spec.brand.accentColor,
        color: "#1F2937",
        fontSize: 28,
        fontWeight: 800,
        boxShadow: "0 18px 0 rgba(15, 81, 50, 0.12)"
      }}
    >
      {spec.content.cta}
    </div>
  );
}

export function ItemList({ spec }: TemplateProps) {
  return (
    <ol
      style={{
        listStyle: "none",
        padding: 0,
        margin: 0,
        display: "grid",
        gap: 18
      }}
    >
      {spec.content.items.map((item, index) => (
        <li
          key={item}
          style={{
            display: "grid",
            gridTemplateColumns: "58px 1fr",
            gap: 18,
            alignItems: "center",
            minHeight: 86,
            padding: "18px 22px",
            background: "rgba(255, 255, 255, 0.72)",
            border: `3px solid ${spec.brand.primaryColor}`,
            borderRadius: 8,
            fontSize: 30,
            fontWeight: 700,
            boxShadow: "0 10px 0 rgba(15, 81, 50, 0.08)"
          }}
        >
          <span
            style={{
              width: 58,
              height: 58,
              borderRadius: 999,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background: spec.brand.primaryColor,
              color: spec.brand.backgroundColor,
              fontSize: 28
            }}
          >
            {index + 1}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}

function BotanicalAccent({ spec }: TemplateProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        right: -80,
        top: -80,
        width: 320,
        height: 320,
        borderRadius: "46% 54% 40% 60%",
        border: `28px solid ${spec.brand.accentColor}`,
        opacity: 0.34,
        transform: "rotate(-18deg)"
      }}
    />
  );
}
