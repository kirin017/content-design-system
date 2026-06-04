import { z } from "zod";

export const DesignTemplateSchema = z.enum([
  "hero_post",
  "listicle",
  "quote",
  "before_after",
  "framework_diagram"
]);

export type DesignTemplate = z.infer<typeof DesignTemplateSchema>;

export const DesignSpecSchema = z.object({
  version: z.literal("1.0"),
  platform: z.string().min(1),
  size: z.object({
    width: z.literal(1080),
    height: z.literal(1080)
  }),
  template: DesignTemplateSchema,
  theme: z.string().min(1),
  brand: z.object({
    primaryColor: z.string().min(1),
    accentColor: z.string().min(1),
    backgroundColor: z.string().min(1),
    textColor: z.string().min(1),
    fontHeading: z.string().min(1),
    fontBody: z.string().min(1),
    logoUrl: z.string().url().or(z.literal("")).optional()
  }),
  content: z.object({
    headline: z.string().min(1),
    subtitle: z.string().optional(),
    items: z.array(z.string().min(1)).default([]),
    cta: z.string().optional()
  }),
  visual: z.object({
    backgroundStyle: z.string().min(1),
    decoration: z.string().min(1),
    density: z.string().min(1)
  })
});

export type DesignSpec = z.infer<typeof DesignSpecSchema>;

export function countHeadlineWords(headline: string): number {
  return headline
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/u)
    .filter(Boolean).length;
}

export function hasLongHeadline(headline: string): boolean {
  return countHeadlineWords(headline) > 14;
}

export function selectTemplateForContentType(contentType: string): DesignTemplate {
  switch (contentType) {
    case "checklist":
    case "tips":
      return "listicle";
    case "case_study":
      return "before_after";
    case "opinion":
      return "quote";
    case "framework":
      return "framework_diagram";
    case "announcement":
      return "hero_post";
    default:
      return "hero_post";
  }
}
