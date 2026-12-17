import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { parseFrontmatter } from "../lib/frontmatter";
import { services, serviceSchema } from "../content/services";
import { faqs, faqCategories } from "../content/faqs";
import { products, productSchema, productSlugs } from "../content/products";
import { problems } from "../content/problems";
import { plans, planSchema, planPriceLabel } from "../content/pricing";
import { projects } from "../content/projects";
import { blogSchema } from "../content/blog/schema";
import { migrateWordPress } from "../scripts/migrate-blog";
import { pageNumber } from "../lib/blog";
import { readBlogFiles } from "../lib/blog-files";
import { renderMarkdown } from "../lib/mdx";
import { caseStudySchema } from "../lib/case-studies";
import { siteSettingsSchema } from "../lib/site-settings";
import { clientSchema, testimonialSchema } from "../lib/clients";
import sharp from "sharp";
import {
  checkUploadedImage,
  coverImageSchema,
  mediaDisplayName,
  mediaFileName,
  mediaKeyPattern,
} from "../lib/media";
import { prepareCover, UploadError } from "../lib/media-storage";

const post = (
  slug = "existing-post",
  extra = "",
  date = "2024-02-29 09:30:00",
) =>
  `<item><title><![CDATA[Existing & useful post]]></title><link>https://example.com/2024/02/${slug}/</link><wp:post_type>post</wp:post_type><wp:post_name>${slug}</wp:post_name><wp:post_date_gmt>${date}</wp:post_date_gmt><wp:post_date>2024-02-29 09:30:00</wp:post_date><wp:status>publish</wp:status><dc:creator>original-writer</dc:creator><category domain="category">Websites</category><category domain="post_tag">Planning</category><content:encoded><![CDATA[<h1>Original heading</h1><p>Text with {curly braces}.</p><script>alert('unsafe')</script><img src="https://example.com/photo.jpg" />]]></content:encoded>${extra}</item>`;
const wxr = (items: string) =>
  `<?xml version="1.0"?><rss xmlns:wp="http://wordpress.org/export/1.2/" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><wp:wxr_version>1.2</wp:wxr_version>${items}</channel></rss>`;
test("service and FAQ content covers the requested scope", () => {
  assert.ok(services.length > 0);
  assert.equal(
    new Set(services.map((service) => service.slug)).size,
    services.length,
  );
  for (const service of services) {
    const words = service.answer.split(/\s+/).length;
    assert.ok(words >= 40 && words <= 60);
    assert.ok(faqs.some((faq) => faq.category === service.faqCategory));
  }
  assert.ok(faqs.length >= 20);
  for (const category of faqCategories)
    assert.ok(faqs.some((faq) => faq.category === category));
  assert.equal(
    serviceSchema.safeParse({
      ...services[0],
      pricing: { mode: "from", fromGBP: -1 },
    }).success,
    false,
  );
});
test("products, problems and plans reference each other correctly", () => {
  const unique = (values: string[]) => new Set(values).size === values.length;
  assert.ok(unique(products.map((product) => product.slug)));
  assert.ok(unique(problems.map((problem) => problem.id)));
  assert.ok(unique(plans.map((plan) => plan.id)));
  const problemIds = new Set(problems.map((problem) => problem.id));
  for (const product of products) {
    const words = product.answer.split(/\s+/).length;
    assert.ok(words >= 40 && words <= 60, product.slug);
    assert.ok(unique(product.features.map((feature) => feature.title)));
    for (const feature of product.features)
      for (const id of feature.problems)
        assert.ok(problemIds.has(id), `${feature.title}: unknown ${id}`);
    for (const id of product.planIds)
      assert.ok(
        plans.some((plan) => plan.id === id),
        `unknown plan ${id}`,
      );
    for (const slug of product.proof.projectSlugs)
      assert.ok(
        projects.some((project) => project.slug === slug),
        slug,
      );
    assert.equal(
      product.proof.liveUrl === null,
      product.proof.liveLabel === null,
    );
    assert.ok(faqs.some((faq) => faq.category === product.faqCategory));
    // A product that isn't live has no feature described as available.
    if (product.status === "early-access")
      assert.ok(
        product.features.every((feature) => feature.status !== "available"),
        product.slug,
      );
  }
  for (const problem of problems) {
    // Each product a problem names has a feature that solves it.
    const solving = problem.products
      .map((slug) => {
        const product = products.find((entry) => entry.slug === slug)!;
        const features = product.features.filter((feature) =>
          feature.problems.includes(problem.id),
        );
        assert.ok(features.length > 0, `${problem.id}: nothing in ${slug}`);
        return features;
      })
      .flat();
    // A problem only counts as available if a live feature solves it.
    const available = solving.some((feature) => feature.status === "available");
    assert.equal(
      problem.status,
      available ? "available" : "early-access",
      problem.id,
    );
  }
  assert.ok(problems.some((problem) => problem.homepage));
  assert.equal(
    productSchema.safeParse({ ...products[0], slug: "unknown" }).success,
    false,
  );
  // Prices are never invented: null shows "Price on request".
  assert.equal(
    planSchema.safeParse({ ...plans[0], monthlyGBP: 0 }).success,
    false,
  );
  assert.equal(
    planPriceLabel({ ...plans[0], monthlyGBP: null }),
    "Price on request",
  );
  assert.equal(planPriceLabel({ ...plans[0], monthlyGBP: 49 }), "£49/month");
  const chatbotPlan = plans.find((plan) => plan.product === "chatbot")!;
  assert.equal(planPriceLabel(chatbotPlan), "Early-access terms on request");
});
test("blog frontmatter, drafts and pagination validation", async () => {
  assert.throws(() =>
    parseFrontmatter("---js\n({title: 'unsafe'})\n---\nText"),
  );
  const posts = await readBlogFiles();
  assert.equal(posts.length, 3);
  assert.ok(posts.every((post) => !post.draft));
  assert.equal(
    blogSchema.safeParse({ ...posts[0], coverAlt: "" }).success,
    false,
  );
  assert.equal(
    blogSchema.safeParse({ ...posts[0], relatedServices: ["unknown"] }).success,
    false,
  );
  assert.equal(
    blogSchema.safeParse({ ...posts[0], updated: "2020-01-01" }).success,
    false,
  );
  assert.equal(pageNumber(undefined), 1);
  for (const invalid of ["0", "-1", "1.5", "1junk", "9007199254740999"])
    assert.equal(pageNumber(invalid), null);
});
test("Markdown headings and unsafe executable MDX", async () => {
  const rendered = await renderMarkdown(
    "## Same heading\n\nA useful answer.\n\n### Same heading\n\n| A | B |\n| --- | --- |\n| One | Two |",
  );
  assert.deepEqual(
    rendered.headings.map((heading) => heading.id),
    ["same-heading", "same-heading-1"],
  );
  await assert.rejects(() =>
    renderMarkdown("export const secret = process.env.SECRET\n\n## Hello"),
  );
  await assert.rejects(() => renderMarkdown("{process.env.SECRET}"));
  await assert.rejects(() => renderMarkdown("<script>alert(1)</script>"));
  await assert.rejects(() => renderMarkdown("# Duplicate H1"));
});
test("WordPress conversion preserves identity, produces drafts and redirect evidence", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "aim-wxr-"));
  try {
    const input = path.join(directory, "source.xml");
    const output = path.join(directory, "out");
    await writeFile(
      input,
      wxr(post() + post() + post("bad-date", "", "2024-02-30 09:30:00")),
    );
    const report = await migrateWordPress(input, output);
    assert.equal(report.imported, 1);
    assert.equal(report.skipped, 2);
    const source = parseFrontmatter(
      await readFile(path.join(output, "existing-post.md"), "utf8"),
    );
    const parsed = blogSchema.parse(source.data);
    assert.equal(parsed.slug, "existing-post");
    assert.equal(parsed.date, "2024-02-29T09:30:00Z");
    assert.equal(parsed.draft, true);
    assert.equal(parsed.category, "Websites");
    assert.deepEqual(parsed.tags, ["Planning"]);
    assert.ok(source.content.includes("## Original heading"));
    assert.ok(!source.content.includes("alert("));
    await renderMarkdown(source.content);
    assert.equal(report.entries[0].sourceAuthor, "original-writer");
    assert.deepEqual(report.entries[0].images, [
      "https://example.com/photo.jpg",
    ]);
    assert.deepEqual(report.redirects, [
      {
        source: "/2024/02/existing-post/",
        destination: "/blog/existing-post",
        statusCode: 301,
      },
    ]);
    assert.ok(
      report.entries[1].issues.some((issue) => issue.includes("Duplicate")),
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
test("WordPress rejects DTDs and invalid exports", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "aim-unsafe-wxr-"));
  try {
    const input = path.join(directory, "source.xml");
    await writeFile(
      input,
      '<!DOCTYPE rss [<!ENTITY x "unsafe">]>' + wxr(post()),
    );
    await assert.rejects(
      () => migrateWordPress(input, path.join(directory, "out")),
      /entity declarations/,
    );
    await writeFile(input, "<rss><channel></channel></rss>");
    await assert.rejects(() =>
      migrateWordPress(input, path.join(directory, "out")),
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
test("existing post files are preserved", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "aim-existing-wxr-"));
  try {
    const input = path.join(directory, "source.xml");
    await writeFile(input, wxr(post()));
    await writeFile(
      path.join(directory, "existing-post.md"),
      "Keep this content",
    );
    const report = await migrateWordPress(input, directory);
    assert.equal(report.imported, 0);
    assert.equal(
      await readFile(path.join(directory, "existing-post.md"), "utf8"),
      "Keep this content",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
test("query permalinks are reported separately and reports are never overwritten", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "aim-query-wxr-"));
  try {
    const input = path.join(directory, "source.xml");
    const output = path.join(directory, "out");
    await writeFile(
      input,
      wxr(post("query-post").replace("/2024/02/query-post/", "/?p=123")),
    );
    const report = await migrateWordPress(input, output);
    assert.equal(report.imported, 1);
    assert.deepEqual(report.redirects, []);
    assert.deepEqual(report.queryRedirects, [
      {
        originalUrl: "https://example.com/?p=123",
        destination: "/blog/query-post",
      },
    ]);
    await assert.rejects(
      () => migrateWordPress(input, output),
      /fresh staging directory/,
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
test("case study validation rejects unsafe links and unknown references", () => {
  const study = {
    title: "Travel website for an Umrah agency",
    slug: "umrah-agency-website",
    summary: "A booking-ready website and enquiry flow.",
    client: "EasyTrip",
    clientWebsite: "https://easytrip.com.pk",
    industry: "Travel & tourism",
    date: "2026-12-01",
    results: ["Launched in six weeks"],
    testimonial: { quote: "Great work.", author: "Director, EasyTrip" },
    services: ["ai-website-software-development"],
    draft: false,
  };
  assert.equal(caseStudySchema.safeParse(study).success, true);
  assert.equal(
    caseStudySchema.safeParse({ ...study, liveUrl: "https://easytrip.com.pk" })
      .success,
    true,
  );
  for (const unsafe of [
    "javascript:alert(1)",
    "data:text/html,hi",
    "ftp://example.com",
  ]) {
    assert.equal(
      caseStudySchema.safeParse({ ...study, clientWebsite: unsafe }).success,
      false,
    );
    assert.equal(
      caseStudySchema.safeParse({ ...study, liveUrl: unsafe }).success,
      false,
    );
  }
  for (const change of [
    { services: ["unknown-service"] },
    { slug: "Bad Slug" },
    { date: "2026-02-30" },
    { testimonial: { quote: "Great work.", author: "" } },
  ])
    assert.equal(
      caseStudySchema.safeParse({ ...study, ...change }).success,
      false,
    );
});
test("cover images accept the library and uploaded covers only", () => {
  const uploaded =
    "https://media.example.com/covers/0b6f5c3e-1d2a-4f7b-9c8d-123456789abc.webp";
  const named =
    "https://media.example.com/covers/0b6f5c3e-1d2a-4f7b-9c8d-123456789abc/team-photo-1.webp";
  for (const src of ["/brand/aim-digital.webp", uploaded, named])
    assert.equal(coverImageSchema.safeParse(src).success, true, src);
  for (const src of [
    "javascript:alert(1)",
    "http://media.example.com/covers/0b6f5c3e-1d2a-4f7b-9c8d-123456789abc.webp",
    "https://media.example.com/other/0b6f5c3e-1d2a-4f7b-9c8d-123456789abc.webp",
    "https://media.example.com/covers/0b6f5c3e-1d2a-4f7b-9c8d-123456789abc.svg",
    `${uploaded}?x=1`,
    "/brand/../secret",
    "/media/blog/0b6f5c3e-1d2a-4f7b-9c8d-123456789abc",
    named.replace("team-photo-1", "Team-Photo"),
    named.replace("team-photo-1", "../secret"),
    named.replace("team-photo-1", "a/b"),
  ])
    assert.equal(coverImageSchema.safeParse(src).success, false, src);

  const previous = process.env.CLOUDFLARE_R2_PUBLIC_URL;
  try {
    process.env.CLOUDFLARE_R2_PUBLIC_URL = "https://media.example.com/";
    assert.doesNotThrow(() => checkUploadedImage(uploaded));
    assert.doesNotThrow(() => checkUploadedImage("/brand/aim-digital.webp"));
    assert.throws(() =>
      checkUploadedImage(uploaded.replace("media.example.com", "evil.example")),
    );
    delete process.env.CLOUDFLARE_R2_PUBLIC_URL;
    assert.throws(() => checkUploadedImage(uploaded));
  } finally {
    if (previous === undefined) delete process.env.CLOUDFLARE_R2_PUBLIC_URL;
    else process.env.CLOUDFLARE_R2_PUBLIC_URL = previous;
  }
});
test("case study covers are optional but need a description", () => {
  const study = {
    title: "Travel website",
    slug: "travel-website",
    summary: "A booking-ready website.",
    client: "EasyTrip",
    industry: "Travel & tourism",
    date: "2026-12-01",
    results: [],
    services: [],
    draft: true,
  };
  const src = "/brand/aim-digital.webp";
  assert.equal(caseStudySchema.safeParse(study).success, true);
  assert.equal(
    caseStudySchema.safeParse({ ...study, cover: { src, alt: "Homepage" } })
      .success,
    true,
  );
  assert.equal(
    caseStudySchema.safeParse({ ...study, cover: { src, alt: " " } }).success,
    false,
  );
});
test("uploaded covers are resized, stripped of metadata and limited to photos", async () => {
  const photo = await sharp({
    create: { width: 2400, height: 1200, channels: 3, background: "#336699" },
  })
    .jpeg()
    .withExif({ IFD0: { Copyright: "private note" } })
    .toBuffer();
  assert.ok((await sharp(photo).metadata()).exif);
  const cover = await prepareCover(photo);
  const output = await sharp(cover.data).metadata();
  assert.equal(output.format, "webp");
  assert.equal(output.exif, undefined);
  assert.deepEqual([cover.width, cover.height], [1600, 800]);

  const small = await sharp({
    create: { width: 400, height: 300, channels: 4, background: "#ffffff" },
  })
    .png()
    .toBuffer();
  assert.equal((await prepareCover(small)).width, 400);

  const svg = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script></svg>',
  );
  const gif = await sharp({
    create: { width: 10, height: 10, channels: 3, background: "#000000" },
  })
    .gif()
    .toBuffer();
  for (const input of [svg, gif, Buffer.from("not an image")])
    await assert.rejects(prepareCover(input), UploadError);
});
test("media names are readable and only site keys can be managed", () => {
  assert.equal(mediaFileName("Team Photo (1).JPG"), "team-photo-1");
  assert.equal(mediaFileName("Café Menü.png"), "cafe-menu");
  assert.equal(mediaFileName("../../etc/passwd"), "passwd");
  assert.equal(mediaFileName("C:\\Users\\me\\Logo.PNG"), "logo");
  assert.equal(mediaFileName("???.jpg"), "image");
  assert.equal(mediaFileName(""), "image");
  assert.equal(mediaFileName(`${"a".repeat(100)}.jpg`).length, 60);
  const id = "0b6f5c3e-1d2a-4f7b-9c8d-123456789abc";
  for (const key of [`covers/${id}.webp`, `covers/${id}/team-photo.webp`])
    assert.equal(mediaKeyPattern.test(key), true, key);
  for (const key of [
    `other/${id}.webp`,
    `covers/${id}/../x.webp`,
    `covers/${id}/x.png`,
    "covers/",
    `/covers/${id}.webp`,
  ])
    assert.equal(mediaKeyPattern.test(key), false, key);
  assert.equal(
    mediaDisplayName(`covers/${id}/team-photo.webp`),
    "team-photo.webp",
  );
  assert.equal(mediaDisplayName(`covers/${id}.webp`), `${id}.webp`);
});
test("queued articles are drafts, one a day, with working links", async () => {
  const queue = await readBlogFiles(
    path.join(process.cwd(), "content/blog-queue"),
  );
  const published = await readBlogFiles();
  assert.ok(queue.length >= 20);
  const day = 24 * 60 * 60 * 1000;
  // Case studies live in the database, so list the ones these articles link to here.
  const caseStudies = [
    "easytrip-travel-website",
    "advance-travel-and-tourism-travel-crm",
  ];
  for (const [index, article] of queue.entries()) {
    assert.ok(article.draft && !article.sample, article.slug);
    assert.ok(
      !published.some((post) => post.slug === article.slug),
      article.slug,
    );
    if (index > 0)
      assert.equal(
        Date.parse(article.date) - Date.parse(queue[index - 1].date),
        day,
        `${article.slug} should be dated the day after the previous article`,
      );
    await renderMarkdown(article.content);
    for (const [, link] of article.content.matchAll(/\]\((\/[^)#]*)/g)) {
      const [, section, slug] = link.split("/");
      const earlier = queue.slice(0, index).map((post) => post.slug);
      const valid =
        (section === "blog" && earlier.includes(slug)) ||
        (section === "products" &&
          (productSlugs as readonly string[]).includes(slug)) ||
        (section === "services" &&
          services.some((service) => service.slug === slug)) ||
        (section === "case-studies" && caseStudies.includes(slug)) ||
        (["work", "contact", "quote"].includes(section) && slug === undefined);
      assert.ok(valid, `${article.slug} links to ${link}`);
    }
  }
});

test("the homepage image setting is optional and only takes our own images", () => {
  // Settings saved before the homepage image existed still load.
  assert.deepEqual(siteSettingsSchema.parse({ logo: null, logoDark: null }), {
    logo: null,
    logoDark: null,
    heroImage: null,
  });
  const uploaded =
    "https://media.aimdigitallimited.co.uk/covers/3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b/travel-crm-dashboard.webp";
  assert.equal(
    siteSettingsSchema.parse({ logo: null, heroImage: uploaded }).heroImage,
    uploaded,
  );
  assert.throws(() =>
    siteSettingsSchema.parse({
      logo: null,
      heroImage: "https://example.com/dashboard.png",
    }),
  );
});

test("client and testimonial fields are validated before saving", () => {
  const client = {
    name: "EasyTrip",
    website: "https://easytrip.com.pk",
    logo: "/clients/easytrip.webp",
    logoAlt: "EasyTrip logo",
    logoPadded: false,
    showLogo: true,
  };
  assert.ok(clientSchema.safeParse(client).success);
  for (const logo of [
    "/clients/../secret",
    "/public/clients/easytrip.webp",
    "https://example.com/logo.png",
  ])
    assert.equal(clientSchema.safeParse({ ...client, logo }).success, false);
  assert.equal(
    clientSchema.safeParse({ ...client, website: "javascript:alert(1)" })
      .success,
    false,
  );
  assert.equal(
    clientSchema.safeParse({ ...client, name: "  " }).success,
    false,
  );
  const testimonial = {
    title: "Amazing Designs and Quality Work!",
    name: null,
    role: "Director",
    company: "Faremakers",
    quote: "Great work.",
    verifiedUrl: null,
    clientId: null,
    published: true,
  };
  assert.ok(testimonialSchema.safeParse(testimonial).success);
  assert.equal(
    testimonialSchema.safeParse({ ...testimonial, quote: "" }).success,
    false,
  );
  assert.equal(
    testimonialSchema.safeParse({
      ...testimonial,
      verifiedUrl: "javascript:alert(1)",
    }).success,
    false,
  );
});
