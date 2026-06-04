import { createElement, type ComponentType, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  DesignSpecSchema,
  type DesignSpec,
  type DesignTemplate
} from "@byt/shared";
import { BeforeAfter } from "./templates/BeforeAfter";
import { FrameworkDiagram } from "./templates/FrameworkDiagram";
import { HeroPost } from "./templates/HeroPost";
import { Listicle } from "./templates/Listicle";
import { Quote } from "./templates/Quote";
import type { TemplateProps } from "./templates/common";

export const templateRegistry: Record<
  DesignTemplate,
  ComponentType<TemplateProps>
> = {
  hero_post: HeroPost,
  listicle: Listicle,
  quote: Quote,
  before_after: BeforeAfter,
  framework_diagram: FrameworkDiagram
};

export function renderDesignSpec(spec: unknown): ReactElement {
  const parsed = parseDesignSpecForRender(spec);
  const Template = templateRegistry[parsed.template];

  return createElement(Template, { spec: parsed });
}

export function renderDesignSpecToHtml(spec: unknown): string {
  return renderToStaticMarkup(renderDesignSpec(spec));
}

function parseDesignSpecForRender(spec: unknown): DesignSpec {
  const result = DesignSpecSchema.safeParse(spec);

  if (!result.success) {
    throw new Error(`Invalid Design Spec: ${result.error.message}`);
  }

  return result.data;
}
