// Adds the articles in content/blog-queue to the database as drafts, one dated for each day.
// Existing slugs are skipped, never overwritten. Publish each one from /admin/posts on its date.
//
//   npm run blog:queue -- --dry-run            show the schedule without writing
//   npm run blog:queue                         import using the dates in the files
//   npm run blog:queue -- --start 2027-01-10   import, one a day from this date
import { existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { readBlogFiles } from "../lib/blog-files";
import { blogSchema } from "../content/blog/schema";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const startIndex = args.indexOf("--start");
const start = startIndex === -1 ? undefined : args[startIndex + 1];
if (
  args.some(
    (arg, i) =>
      arg !== "--dry-run" && arg !== "--start" && i !== startIndex + 1,
  ) ||
  (startIndex !== -1 && !/^\d{4}-\d{2}-\d{2}$/.test(start ?? ""))
)
  throw new Error(
    "Usage: npm run blog:queue -- [--dry-run] [--start YYYY-MM-DD]",
  );

const queue = await readBlogFiles(
  path.join(process.cwd(), "content/blog-queue"),
);
const day = 24 * 60 * 60 * 1000;
const planned = queue.map(({ content, ...frontmatter }, index) => {
  const date = start
    ? new Date(Date.parse(start) + index * day).toISOString().slice(0, 10)
    : frontmatter.date;
  return {
    content,
    metadata: blogSchema.parse({ ...frontmatter, date, draft: true }),
  };
});

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const connectionString = process.env.DATABASE_URL;
if (!connectionString)
  throw new Error("Set DATABASE_URL before importing articles.");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
try {
  const existing = new Set(
    (await db.blogPost.findMany({ select: { slug: true } })).map(
      (row) => row.slug,
    ),
  );
  let added = 0;
  for (const { metadata, content } of planned) {
    const skip = existing.has(metadata.slug);
    console.log(
      `${metadata.date}  ${skip ? "skip (already exists)" : "add draft"}  ${metadata.slug}`,
    );
    if (skip || dryRun) continue;
    const now = new Date();
    await db.blogPost.create({
      data: {
        id: randomUUID(),
        slug: metadata.slug,
        metadata,
        content,
        draft: true,
        publishedAt: new Date(metadata.date),
        createdAt: now,
        modifiedAt: now,
      },
    });
    added++;
  }
  console.log(
    dryRun
      ? "Dry run: nothing was written."
      : `Added ${added} drafts. Publish each one from /admin/posts on its date.`,
  );
} finally {
  await db.$disconnect();
}
