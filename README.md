# AIM Digital website — Phase 2

Local Next.js App Router website for AIM DIGITAL UK LTD. This checkpoint includes the home page, eight dynamic service pages, a searchable grouped FAQ, a quote enquiry form and a migration-friendly Markdown/MDX blog with three labelled sample articles. Full SEO, consent-controlled analytics and final deployment remain later-phase work.

## Run

Use Node 22+ (Node 24 LTS recommended).

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3002. To verify:

Use `npm run dev` while editing. It updates pages and styles together. For a production preview, stop any running `npm start` process before rebuilding, then run `npm start` again. Rebuilding underneath a running production server can leave it referencing removed CSS/JavaScript chunks or an outdated route manifest.

```sh
npm run typecheck
npm run test:content
npm run lint
npm run format:check
npm run build
npm start
```

## Edit

- `config/site.ts`: company identity, contact, socials, booking URL, navigation, free discovery for every new client, typical £20/hour project rate and deadline approach.
- `content/services.ts`: all eight services, icons, answer-first copy, scope, deliverables, process, comparisons and configurable quote/from pricing.
- `config/site.ts` also holds the `aimdigitaluk` profile/feedback links and owner-reported eBay figures. See [the eBay showcase guide](docs/ebay-showcase.md) for dated screenshots and case-study evidence.
- `content/projects.ts`: five owner-supplied real projects, with in-progress and director-experience attribution. See [the project content record](docs/project-content.md).
- Clients and testimonials are managed in the admin at `/admin/clients` and `/admin/testimonials` (tables `clients` and `testimonials`, validated by `lib/clients.ts`). A client's logo shows only when "The client agreed to us showing their logo" is ticked; otherwise the name is shown. Testimonials stay hidden until published. Projects in `content/projects.ts` find their client's logo and website by `clientName`, so keep it the same as the client's name in the admin. See [logo sources](docs/client-logos.md).
- `content/faqs.ts`: 31 FAQs across eight categories; `/faq` supports search and filtering.
- `content/blog/*.mdx`: sample articles; `schema.ts` defines frontmatter and approved authors.
- `lib/blog.ts`, `lib/frontmatter.ts`, `lib/mdx.tsx`: draft exclusion, schema validation and restricted Markdown rendering.
- `app/globals.css`: light/dark semantic tokens based on the existing branding.

All enquiry and free-discovery CTAs lead to `/contact` (`/quote` redirects there). The form collects name, email, optional company/phone, service, budget, timing and project requirements. `/api/quote` validates submissions and sends a plain-text email through [Resend](https://resend.com) to **support@aimdigitallimited.co.uk**; Reply-To uses the client's email. The product pages' "See it live" form (`/api/demo-link`) works the same way: it emails our team, who reply with the demo link. The destination is `site.email` in `config/site.ts` (used site-wide). Success is shown only after Resend accepts the email; delivery to the inbox must be verified separately.

To enable sending, sign in to the admin and open **Settings → Email**: paste a Resend API key ("Sending access" is enough), set the "Send from" address and click **Send test email**. The address must be on a domain verified in Resend (resend.com/domains). The settings are stored in the database (row 2 of `site_settings`) and the key is never shown again. `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in the environment are the fallback. The mail code is in `lib/mailer.ts`; without a key, the forms report that sending failed. Never put secrets into `NEXT_PUBLIC_*` variables. Run `npm run test:quote` for validation and mocked email tests; no real email is sent by tests. The endpoints have a honeypot, same-origin checking, field limits, and an idempotency key taken from the request ID, so Resend sends a retried submission only once. Each visitor (by IP address) can send each form 5 times an hour; the count is kept in the `admin_rate_limits` table (`lib/form-limit.ts`), so it holds across serverless instances. If the database can't be reached, the form still sends.

Meeting CTA uses the current site's contact page; set `NEXT_PUBLIC_BOOKING_URL` to a verified booking URL when available. Analytics and external booking embeds have not been implemented.

See [the source audit](docs/source-audit.md) for recovered details and unresolved evidence, and [the architecture](docs/architecture.md) for implementation decisions and phase scope. Publication of client logos, testimonials, metrics and claims requires verified source data. Legal documents and analytics consent remain Phase 4 work.

Phase 1 build, TypeScript, ESLint and formatting checks passed. See [validation results and the outstanding development-tool advisory](docs/phase-1-validation.md). Production dependency audit reported zero vulnerabilities; browser and Lighthouse testing remain pending.

Phase 2 results and limitations are recorded in [the Phase 2 validation report](docs/phase-2-validation.md), including seven content/importer tests and local HTTP checks.

## Blog and migration

The owner confirmed WordPress. Export posts as WXR XML and follow [the migration guide](docs/blog-migration.md):

```sh
npm run migrate:blog -- /absolute/path/export.xml --out content/blog-import
```

No real export has been supplied yet. Imported posts stay as drafts; review the missing-field report, author attribution, media and generated redirects before publishing. The importer is tested with synthetic fixtures and preserves supported source slugs/dates without overwriting files. Generated redirects are review artifacts; activation is Phase 4 work.

Blog routes: `/blog`, `/blog/[slug]`, `/blog/category/[category]` and `/blog/tag/[tag]`. Archives paginate using `?page=2`; invalid or out-of-range pages return 404. The current page size is two to exercise pagination with three samples. Increase `PAGE_SIZE` in `lib/blog.ts` for your actual catalogue.

Category/tag indexes render on demand because they read pagination query parameters. Articles and service pages prerender at build time. Redeploy after changing local content. Blog bodies support Markdown, GFM tables and automatically linked H2/H3 contents; executable MDX and inline images are rejected. Use validated cover assets through next/image.

## Case studies

Case studies are written in the admin studio at `/admin/case-studies`, stored in the `case_studies` table and validated by `lib/case-studies.ts`. Public routes: `/case-studies` and `/case-studies/[slug]`; the latest three also appear on `/work`, and published studies are listed in the sitemap. Drafts and future-dated studies stay private. Bodies use the same restricted Markdown as the blog. Choosing a client from `/admin/clients` shows their logo when it's allowed; any other client shows as a name.

The table comes from the `20261211181250_case_studies` migration. Run `npm run db:deploy` against each database **before** deploying this code, otherwise `/work`, `/case-studies` and the sitemap return errors.

## Site settings

The header and footer logo is chosen in the admin at `/admin/settings`: upload an image or pick one from the media library. It is stored in the `site_settings` table (one row) and validated by `lib/site-settings.ts`. Until a logo is saved, the site shows the built-in `public/brand/aim-digital.webp` on a white box. A chosen logo sits on a transparent background. An optional second logo with light lettering is shown in the dark theme; without one, the dark theme shows the main logo on a white box. The value is cached; saving it in the admin refreshes every page. The media library won't delete the image in use as the logo.

The table comes from the `20261213120000_site_settings` migration. Run `npm run db:deploy` against each database **before** deploying this code. Until then, the public site shows the built-in logo, but `/admin/settings` and the media library show an error. In development, restart `npm run dev` after any schema change: the running server keeps the Prisma client it created at startup, which doesn't know the new tables.

## Next checkpoint

Wait for the owner's “continue” before Phase 3: real projects, testimonials, trust pages, About, Contact and Quote forms with email sending.

## Deployment direction

Vercel framework preset: Next.js. Build command: `npm run build`. Use the production domain in `NEXT_PUBLIC_SITE_URL`. Final DNS, redirect mapping, crawl controls, Search Console verification, legal review and performance checklist arrive in Phase 5 after the complete SEO/consent layer. No deployment performed in Phase 1.
