import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { services } from "@/content/services";
import { products } from "@/content/products";
import { taxonomySlug } from "@/content/blog/schema";
import { getPosts } from "@/lib/blog";
import { getCaseStudies } from "@/lib/case-studies";

// Reads published posts and case studies per request, so new ones appear without a rebuild.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => new URL(path, site.url).toString();
  const [posts, caseStudies] = await Promise.all([
    getPosts(),
    getCaseStudies(),
  ]);
  const pages = [
    "/",
    "/products",
    "/services",
    "/work",
    "/blog",
    "/faq",
    "/about",
    "/contact",
    "/quote",
    "/privacy",
    "/terms",
  ];
  const categories = [
    ...new Set(posts.map((post) => taxonomySlug(post.category))),
  ];
  return [
    ...pages.map((path) => ({ url: url(path) })),
    ...products.map((product) => ({ url: url(`/products/${product.slug}`) })),
    ...services.map((service) => ({ url: url(`/services/${service.slug}`) })),
    ...posts.map((post) => ({
      url: url(`/blog/${post.slug}`),
      lastModified: post.updated ?? post.date,
    })),
    ...categories.map((slug) => ({ url: url(`/blog/category/${slug}`) })),
    ...(caseStudies.length > 0 ? [{ url: url("/case-studies") }] : []),
    ...caseStudies.map((study) => ({
      url: url(`/case-studies/${study.slug}`),
      lastModified: study.modifiedAt,
    })),
  ];
}
