import {
  DesignSpecSchema,
  selectTemplateForContentType,
  type DesignSpec
} from "@byt/shared";

interface CreateDesignSpecInput {
  content: {
    headline: string;
    body: string;
    cta?: string | undefined;
    platform: string;
    content_type: string;
  };
  brand?: DesignSpec["brand"];
}

const defaultBytBrand: DesignSpec["brand"] = {
  primaryColor: "#0F5132",
  accentColor: "#F59E0B",
  backgroundColor: "#FFF8EC",
  textColor: "#1F2937",
  fontHeading: "Inter",
  fontBody: "Inter",
  logoUrl: ""
};

export function createDesignSpec(input: CreateDesignSpecInput): DesignSpec {
  const template = selectTemplateForContentType(input.content.content_type);

  return DesignSpecSchema.parse({
    version: "1.0",
    platform: input.content.platform,
    size: {
      width: 1080,
      height: 1080
    },
    template,
    theme: "byt-warm",
    brand: input.brand ?? defaultBytBrand,
    content: {
      headline: input.content.headline,
      subtitle: summarizeBody(input.content.body),
      items: template === "listicle" ? defaultListItems() : [],
      cta: input.content.cta
    },
    visual: {
      backgroundStyle: "solid",
      decoration: "botanical",
      density: "medium"
    }
  });
}

function summarizeBody(body: string): string {
  return body.split(/\n|\./u).find((part) => part.trim().length > 0)?.trim() ?? "";
}

function defaultListItems(): string[] {
  return [
    "Chon bua sang gon nhe",
    "Uu tien do uong sach",
    "Lap lai thoi quen nho"
  ];
}
