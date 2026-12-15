import "server-only";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { connection } from "next/server";
import { z } from "zod";
import {
  Prisma,
  type CaseStudy as CaseStudyRow,
} from "@/lib/generated/prisma/client";
import { services } from "@/content/services";
import { getDatabase } from "@/lib/db";
import { checkUploadedImage, coverImageSchema } from "@/lib/media";
import { renderMarkdown } from "@/lib/mdx";

export const caseStudySchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  summary: z.string().trim().min(1).max(300),
  client: z.string().trim().min(1).max(150),
  // Plain z.url() accepts javascript: URLs, so only allow web addresses.
  clientWebsite: z
    .url({ protocol: /^https?$/, hostname: z.regexes.domain })
    .optional(),
  // The finished work itself (live site or app), shown as a button on the page.
  liveUrl: z
    .url({ protocol: /^https?$/, hostname: z.regexes.domain })
    .optional(),
  industry: z.string().trim().min(1).max(80),
  cover: z
    .object({
      src: coverImageSchema,
      alt: z.string().trim().min(1, "Describe the cover image").max(300),
    })
    .optional(),
  date: z.iso.date(),
  results: z.array(z.string().trim().min(1).max(300)).max(8),
  testimonial: z
    .object({
      quote: z.string().trim().min(1).max(1000),
      author: z.string().trim().min(1, "Add who gave the testimonial").max(150),
    })
    .optional(),
  services: z.array(
    z
      .string()
      .refine(
        (value) => services.some((service) => service.slug === value),
        "Unknown service slug",
      ),
  ),
  draft: z.boolean(),
});
export type CaseStudy = z.infer<typeof caseStudySchema> & {
  id: string;
  content: string;
  version: number;
  modifiedAt: string;
};
const editorSchema = caseStudySchema.extend({
  id: z.uuid().optional(),
  version: z.number().int().positive().optional(),
  content: z.string().max(200000),
});

function fromRow(row: CaseStudyRow): CaseStudy {
  return {
    ...caseStudySchema.parse(row.metadata),
    id: row.id,
    content: row.content,
    version: row.version,
    modifiedAt: row.modifiedAt.toISOString(),
  };
}

export async function listCaseStudies(includeDrafts = false) {
  const query: Prisma.CaseStudyFindManyArgs = includeDrafts
    ? { orderBy: { modifiedAt: "desc" } }
    : {
        where: { draft: false, publishedAt: { lte: new Date() } },
        orderBy: [{ publishedAt: "desc" }, { slug: "asc" }],
      };
  const rows = await getDatabase().caseStudy.findMany(query);
  return rows.map(fromRow);
}

export async function findCaseStudyById(id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const row = await getDatabase().caseStudy.findUnique({ where: { id } });
  return row ? fromRow(row) : null;
}

export async function saveCaseStudy(input: unknown) {
  const { id, version, content, ...fields } = editorSchema.parse(input);
  if (!fields.draft && !content.trim())
    throw new Error("Add the case study content before publishing.");
  if (!fields.draft && Date.parse(fields.date) > Date.now())
    throw new Error("Choose today or an earlier publication date.");
  checkUploadedImage(fields.cover?.src);
  // Compile before saving: JSX, imports, scripts, H1s and inline images are rejected.
  await renderMarkdown(content);
  const db = getDatabase();
  const now = new Date();
  const data = {
    metadata: fields,
    content,
    draft: fields.draft,
    publishedAt: new Date(fields.date),
    modifiedAt: now,
  };
  if (id) {
    const existing = await findCaseStudyById(id);
    if (!existing) throw new Error("This case study no longer exists.");
    if (existing.slug !== fields.slug)
      throw new Error(
        "The URL slug cannot change after the first save. Create a new case study to use another URL.",
      );
    if (!version) throw new Error("Reload this case study before saving.");
    const result = await db.caseStudy.updateMany({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });
    if (!result.count)
      throw new Error(
        "This case study changed in another tab. Reload it before saving so your changes do not overwrite newer work.",
      );
    return id;
  }
  const newId = randomUUID();
  try {
    await db.caseStudy.create({
      data: { ...data, id: newId, slug: fields.slug, createdAt: now },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      throw new Error(
        "A case study already uses this URL slug. Choose another one.",
      );
    throw error;
  }
  return newId;
}

export async function deleteCaseStudy(id: string, version: number) {
  // Postgres rejects malformed UUIDs with a query error, so filter them out first.
  const result = z.uuid().safeParse(id).success
    ? await getDatabase().caseStudy.deleteMany({ where: { id, version } })
    : { count: 0 };
  if (!result.count)
    throw new Error(
      "The case study changed or was deleted. Reload the list and try again.",
    );
}

// Case studies change at runtime via /admin, so public pages read them per request.
export const getCaseStudies = cache(async () => {
  await connection();
  return listCaseStudies();
});
export async function getCaseStudy(slug: string) {
  return (await getCaseStudies()).find((study) => study.slug === slug);
}
