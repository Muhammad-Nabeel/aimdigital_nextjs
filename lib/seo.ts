import type { Metadata } from "next";
import { site } from "@/config/site";

// Google shows about 60 characters of a title; drop the " | AIM Digital" suffix
// from the layout's template when it would push the title past that.
export function seoTitle(title: string): Metadata["title"] {
  return `${title} | ${site.shortName}`.length > 60
    ? { absolute: title }
    : title;
}

// Metadata objects merge shallowly, so a page that sets openGraph replaces the
// layout's. Every page spreads these in to keep the site name and share image.
export const openGraphDefaults = {
  type: "website" as const,
  siteName: site.shortName,
  locale: "en_GB",
  images: [
    {
      url: "/brand/og-default.png",
      width: 1200,
      height: 630,
      alt: "AIM Digital logo",
    },
  ],
};

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title: seoTitle(title),
    description,
    alternates: { canonical: path },
    openGraph: { ...openGraphDefaults, title, description, url: path },
  };
}
