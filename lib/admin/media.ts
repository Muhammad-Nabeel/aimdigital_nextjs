import "server-only";
import { listPosts } from "@/lib/blog-store";
import { listCaseStudies } from "@/lib/case-studies";
import { listClients } from "@/lib/clients";
import { mediaDisplayName } from "@/lib/media";
import { listMedia } from "@/lib/media-storage";
import { findSiteSettings } from "@/lib/site-settings";

export type MediaUse = { title: string; href: string; kind: string };
export type MediaItem = {
  key: string;
  url: string;
  name: string;
  size: number;
  uploadedAt: string;
  usedBy: MediaUse[];
};

// Which articles and case studies, drafts included, use each image as their cover, and
// whether it is the site logo, the homepage image or a client logo.
export async function mediaUsage() {
  const [posts, studies, settings, clients] = await Promise.all([
    listPosts(true),
    listCaseStudies(true),
    findSiteSettings(),
    listClients(),
  ]);
  const usage = new Map<string, MediaUse[]>();
  const add = (url: string | undefined, use: MediaUse) => {
    if (url) usage.set(url, [...(usage.get(url) ?? []), use]);
  };
  for (const post of posts)
    add(post.coverImage, {
      title: post.title,
      href: `/admin/posts/${post.id}`,
      kind: "Article",
    });
  for (const study of studies)
    add(study.cover?.src, {
      title: study.title,
      href: `/admin/case-studies/${study.id}`,
      kind: "Case study",
    });
  add(settings.logo ?? undefined, {
    title: "Site logo",
    href: "/admin/settings",
    kind: "Setting",
  });
  add(settings.logoDark ?? undefined, {
    title: "Site logo (dark theme)",
    href: "/admin/settings",
    kind: "Setting",
  });
  add(settings.heroImage ?? undefined, {
    title: "Homepage image",
    href: "/admin/settings",
    kind: "Setting",
  });
  for (const client of clients)
    add(client.logo, {
      title: `${client.name} logo`,
      href: `/admin/clients/${client.id}`,
      kind: "Client",
    });
  return usage;
}

export async function listMediaItems(): Promise<MediaItem[]> {
  const [files, usage] = await Promise.all([listMedia(), mediaUsage()]);
  return files.map((file) => ({
    ...file,
    name: mediaDisplayName(file.key),
    usedBy: usage.get(file.url) ?? [],
  }));
}
