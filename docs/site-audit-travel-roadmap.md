# Site audit and travel-first development roadmap

- **Date:** 11 December 2026
- **Updated:** 13 December 2026. Q1 and Q2 are answered (see [§5.2](#52-product-pages-travel-crm-travel-websites-travel-chatbot)), and Q11 is new. Q9 is answered, [§14](#14-digital-products-shop) covers the digital-products shop, and Q12 is new.
- **Scope:** this repository (the marketing site at aimdigitallimited.co.uk)
- **Also covered:** the digital-products shop at shop.aimdigitallimited.co.uk. It runs on Payhip, not in this repo (see [§14](#14-digital-products-shop)).
- **Target market:** UK travel businesses first, global later
- **Pricing:** placeholders only (see [§6](#6-pricing-placeholders))

This document turns the audit into tickets a developer can work from. Each ticket has an ID, the files it affects and acceptance criteria. Read [§1](#1-context-and-decisions) for the "why", then work through [§9](#9-roadmap-and-ticket-order) in order.

> **Before writing any Next.js code**, read the relevant guide in `node_modules/next/dist/docs/` (see `AGENTS.md`). This project runs Next.js 16 and **does not** enable `cacheComponents`. Use the "previous model" caching guide: `01-app/02-guides/caching-without-cache-components.md`.

---

## 1. Context and decisions

### Business decisions (confirmed by the owner)

| Decision       | Detail                                                                           |
| -------------- | -------------------------------------------------------------------------------- |
| Niche          | Travel first                                                                     |
| First market   | United Kingdom. Expand globally (Gulf, Pakistan, others) once the UK is proven.  |
| Products       | Travel CRM, Travel Website, Chatbot integrations (WhatsApp, Facebook, Instagram) |
| Chatbot status | **In development, not live.** It is not in the website or the CRM yet.           |
| Differentiator | We customise the products to each client's requirements.                         |
| Pricing        | Placeholders until the owner supplies numbers                                    |

### Positioning

Sell **one system with one promise**, not three separate products:

> **Travel software that fits how your agency works.**
> A custom travel CRM and agency websites for UK travel businesses, set up around your workflows by a UK team. WhatsApp and social chatbot in early access.

- **Travel CRM:** the core product customers stay for, and the recurring revenue.
- **Travel Website:** the entry offer or upsell, which feeds enquiries into the CRM.
- **Chatbot:** early access only. Use it to collect demand and requirements, never as a live feature.

### Why customisation is the lead message

At least one competitor, Travel Connect (travelconnect.pk, Pakistan), says in its public FAQ that "customization or integration is not possible". It also says WhatsApp enquiries are "created manually in the CRM". Our willingness to customise is the clearest difference, and it is true today.

### Rules every page must follow

1. **No unconfirmed claims.** Every feature, number, logo and testimonial must be confirmed by the owner. Record who confirmed it and when in the content file, using the existing `// … supplied by the owner on <date>` comment pattern.
2. **Label the chatbot clearly.** It must say "Early access" or "In development" everywhere it appears: cards, navigation, meta descriptions, FAQs and structured data. UK advertising rules (the ASA / CAP Code) prohibit misleading claims about what a product can do or when it is available.
3. **No fake prices.** If a price is `null`, the page shows "Price on request" (see §6).
4. **No review or rating structured data** until verifiable review data exists. This is already a rule in `docs/architecture.md`.

---

## 2. Audit evidence (11 Dec 2026)

| Check            | Command                | Result                                                                                                          |
| ---------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| Typecheck        | `npm run typecheck`    | ✅ Pass                                                                                                         |
| Production build | `npm run build`        | ✅ Pass, 30 routes. `/` is **dynamic (ƒ)**.                                                                     |
| Lint             | `npm run lint`         | ❌ 1 error: `react-hooks/set-state-in-effect` in `components/admin/auth-form.tsx:17`                            |
| Quote tests      | `npm run test:quote`   | ✅ 1/1                                                                                                          |
| Content tests    | `npm run test:content` | ❌ 5/7 pass (see T2)                                                                                            |
| Dependencies     | `npm audit`            | ❌ 1 critical (cross-spawn), 3 high (Prisma's `effect` dependency), plus moderates (fast-xml-parser, minimatch) |

### What is already good (keep it)

- **Admin login:** hashed session tokens, a `__Host-` cookie in production, a database-backed rate limiter, and a one-time setup key used inside a transaction.
- **Quote API:** zod validation, a check that the request came from our own site, a body-size limit, a honeypot field, an idempotency key and a request timeout.
- **Security headers and crawling:** security headers are set, `/admin` is set to noindex, and `robots.txt` disallows `/admin` and `/api/`.
- **Content validation:** content is validated with zod in `content/*.ts` and `config/site.ts`. New content models should follow this pattern.

---

## 3. Findings

**Severity:** **P0** blocks the travel launch or harms trust, **P1** should ship with the launch, **P2** is a follow-up.

### 3.1 Positioning and conversion

| ID  | Sev | Finding                                                                                                                                             | Location                                                                                              |
| --- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| F1  | P0  | The travel products (CRM, website, chatbot) are not on the site at all.                                                                             | no routes                                                                                             |
| F2  | P0  | The homepage hero is generic ("Big ambitions. Smart solutions.") and says nothing about travel.                                                     | `components/home/hero.tsx`                                                                            |
| F3  | P0  | "£20/hour" leads the hero and pricing sections. It positions us as a low-cost freelancer, and an hourly rate conflicts with selling a subscription. | `components/home/hero.tsx`, `components/home/pricing.tsx`, `config/site.ts` (`pricing.hourlyRateGBP`) |
| F4  | P0  | The navigation and homepage present 10 unrelated services (eBay, Etsy, copywriting, …). This dilutes the travel niche.                              | `config/site.ts` (`navigation`), `app/page.tsx`, `content/services.ts`                                |
| F5  | P1  | There is no pricing page, no demo request flow and no early-access capture.                                                                         | none                                                                                                  |
| F6  | P1  | The quote form asks about service, budget and timeline. It does not qualify travel leads (agency type, team size, WhatsApp number).                 | `components/quote-form.tsx`, `lib/quote.ts`                                                           |
| F7  | P1  | We have no travel-specific FAQs, so buyers' questions about GDPR, data hosting, migration, contracts and support go unanswered.                     | `content/faqs.ts`                                                                                     |

### 3.2 Trust

| ID  | Sev | Finding                                                                                                                                | Location                                                                                                      |
| --- | --- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| F8  | P0  | "Logo display permissions to be confirmed." is shown to visitors.                                                                      | `components/home/logo-cloud.tsx` (`permissionConfirmed: false` for every client in `content/testimonials.ts`) |
| F9  | P1  | BusyBees Dubai (the director's personal experience) appears under "Businesses we've worked with".                                      | `content/testimonials.ts`, `components/home/logo-cloud.tsx`                                                   |
| F10 | P1  | The only testimonial is anonymous and has `verifiedUrl: null`.                                                                         | `content/testimonials.ts`                                                                                     |
| F11 | P1  | The stats are weak ("2.5 years / 5 clients / 10+ projects"), and there are no travel-specific results.                                 | `content/testimonials.ts` (`stats`)                                                                           |
| F12 | P1  | Two of the three team members have no photo, and none has a LinkedIn link. There is an open TODO for business hours and response time. | `config/site.ts` (`leadership`, line 144)                                                                     |
| F13 | P1  | We have no data-protection or security page. UK agencies will store passport and payment details in the CRM and will expect a DPA.     | none                                                                                                          |

### 3.3 Technical

| ID  | Sev | Finding                                                                                                                                                        | Location                                                   |
| --- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| F14 | P1  | No analytics, so we can't measure conversions. `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `GOOGLE_SITE_VERIFICATION` are in `.env.example` but no code reads them.    | `.env.example`                                             |
| F15 | P1  | There is no default Open Graph image. Shared links on WhatsApp, LinkedIn and Facebook show no preview. Only blog posts set `openGraph`.                        | `app/layout.tsx`                                           |
| F16 | P1  | `/api/quote` has no rate limiting or captcha. The Upstash and Turnstile variables are in `.env.example` but unused, so bots can use up the Zoho sending limit. | `app/api/quote/route.ts`                                   |
| F17 | P2  | The homepage renders dynamically on every request, because `getPosts()` calls `connection()` and `/` queries Postgres on each visit.                           | `lib/blog.ts`, `app/page.tsx`                              |
| F18 | P2  | The site uses two email addresses: `info@` in `config/site.ts`, and `support@` in `lib/quote.ts` and the quote API's error message.                            | `config/site.ts`, `lib/quote.ts`, `app/api/quote/route.ts` |
| F19 | P2  | The structured data only covers FAQPage and BreadcrumbList. There is no Organization schema, and no SoftwareApplication schema for the products.               | `lib/schema/json-ld.tsx`                                   |
| F20 | P2  | 1 lint error, 2 failing tests and `npm audit` findings (details in T1–T3).                                                                                     | see §2                                                     |
| F21 | P2  | `docs/architecture.md` still says "all eight services". There are now 10.                                                                                      | `docs/architecture.md`                                     |

---

## 4. Target site structure (UK first)

### 4.1 Routes

| Route                                                 | Status      | Purpose                                                           |
| ----------------------------------------------------- | ----------- | ----------------------------------------------------------------- |
| `/`                                                   | **Rewrite** | Travel-first homepage (§5.1)                                      |
| `/travel-crm`                                         | **New**     | CRM product page                                                  |
| `/travel-websites`                                    | **New**     | Travel website product page                                       |
| `/travel-chatbot`                                     | **New**     | Chatbot page, **early access**, with signup                       |
| `/pricing`                                            | **New**     | Plans with placeholders (§6)                                      |
| `/demo`                                               | **New**     | Demo and early-access request form (§7)                           |
| `/for/uk-travel-agents`                               | **New**     | Segment page: independent agencies and homeworkers                |
| `/for/umrah-agencies`                                 | **New**     | Segment page: UK Umrah and Hajj operators                         |
| `/case-studies/faremakers`                            | **New**     | Full travel case study (needs owner data)                         |
| `/data-protection`                                    | **New**     | UK GDPR, data hosting, DPA, security practices                    |
| `/services`, `/services/[slug]`                       | Keep        | Shown as "Other services" in the footer and a small homepage link |
| `/work`, `/blog`, `/faq`, `/about`, `/contact`, legal | Keep        | Update copy where noted                                           |
| `/quote`                                              | Keep        | Still used for custom and other-service work                      |

Use **explicit route folders** for the three product pages (for example `app/travel-crm/page.tsx`). Don't use a root catch-all. All three render one shared `ProductPage` component fed from `content/products.ts`, the same way `content/services.ts` feeds the service pages.

Add every new route to `app/sitemap.ts`.

### 4.2 Navigation

Replace `navigation` in `config/site.ts`:

```ts
export const navigation = [
  { label: "Travel CRM", href: "/travel-crm" },
  { label: "Travel websites", href: "/travel-websites" },
  { label: "Chatbot (early access)", href: "/travel-chatbot" },
  { label: "Pricing", href: "/pricing" },
  { label: "Case study", href: "/case-studies/faremakers" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
```

- Change the header's primary CTA from "Request a quote" to **"Book a demo"**, linking to `/demo`.
- Add a footer column, "Other services", that links to `/services`. Keep Insights, FAQ, Our work and the legal links in the footer.

---

## 5. Page specifications

The copy below gives direction only. The owner must confirm every feature claim before launch.

### 5.1 Homepage `/` (sections in order)

1. **Hero.**
   - Headline options (pick one):
     - "Travel software that fits how your agency works."
     - "The custom CRM and website for UK travel agencies."
     - "Stop losing travel enquiries in WhatsApp and spreadsheets."
   - Subheadline: "A travel CRM and agency websites, set up around your workflows by a UK team. WhatsApp & social chatbot in early access."
   - CTAs: **Book a demo** (`/demo`), primary; **See pricing** (`/pricing`), secondary.
   - Trust line: "UK registered (Company no. 15780709) · UK GDPR · Customised to your agency". Remove the hourly rate.
   - Keep the Trustpilot widget.
2. **Problem.** 3 short pain points: enquiries spread across WhatsApp, email and phone; quotes and bookings tracked in spreadsheets; no follow-up, so leads go cold.
3. **Products.** 3 cards (CRM, Website, Chatbot). The chatbot card shows an **"Early access"** badge.
4. **Built around you.** How customisation works: discovery → configuration → training → support. This is the main differentiator.
5. **Case study teaser.** Faremakers, with a metric if the owner can supply one. Links to `/case-studies/faremakers`.
6. **Pricing teaser.** "Plans from £[TBC]/month", or "Simple monthly plans" while prices are `null`. Links to `/pricing`.
7. **Trust.** UK company details, data protection (links to `/data-protection`), the named team (existing `Leadership` component) and client logos **with permission only** (T-C1).
8. **Travel FAQ.** 4–6 items from the new `Travel` FAQ category (§5.6).
9. **Final CTA.** Book a demo.
10. A small link: "Need a website, SEO or marketplace help? See our other services →".

**Remove from the homepage:** the `Pricing` component (hourly rate), the 9-service grid, and the general "Selected client work" grid. Keep `/work` reachable from the footer.

### 5.2 Product pages (`/travel-crm`, `/travel-websites`, `/travel-chatbot`)

All three use the same template:

1. **Hero:** product name, one-line outcome and status badge (`Available` or `Early access`), with the CTAs Book a demo / Join early access.
2. **Who it's for:** UK independent agencies, homeworkers, Umrah and Hajj operators and small tour operators.
3. **Features:** a grid built from `features[]`. Every feature has a `status`. Features marked `in-development` show a "Coming soon" label, or are left off (the owner decides).
4. **Customisation:** what can be tailored and how it's scoped. Mention that custom work is quoted separately.
5. **Screenshots or a short video:** real product screenshots only, never mock-ups shown as real.
6. **Pricing summary:** links to `/pricing`.
7. **Product FAQs.**
8. **CTA.**

Product-specific notes:

- **`/travel-crm`.** Live at crm.aimdigitallimited.co.uk. Q1 was answered from the `travel-crm` code and its `docs/` folder, and confirmed by the owner on 13 December 2026.
  - **Available today:**
    - Leads for 9 trip types: flight (including multi-city), hotel, visa, tour, Umrah, Hajj, insurance, package and other.
    - A duplicate check by phone number, a lead inbox, "available leads" and "my leads", assignment rules, follow-up reminders, a history of remarks, and the past trips of repeat customers.
    - A website enquiry form can send enquiries to the CRM inbox, and admins get a notification.
    - Sales for tickets, visas, hotels, tours, Umrah, Hajj, insurance and packages, with PNR, airline, sector and taxes. Profit is calculated automatically.
    - Refunds, printable invoices, and receipts the customer can verify through a link.
    - A receipt counts only after a second admin approves it.
    - Accounting: ledger, chart of accounts, trial balance, profit and loss, cash book, cash in hand, customer and agent statements, card charges, and expense, payment, transfer and journal vouchers.
    - Multiple branches. Each user belongs to one branch, and staff who aren't admins see only their own branch's records.
    - About 20 reports, including the sales graph, staff and customer profit, departures and tickets.
    - User roles, an edit log, an activity audit trail, and data import from a previous system.
  - **Do not claim yet:**
    - SMS: no provider is connected.
    - Balance sheet and cash-flow statements.
    - Multi-factor authentication and the remaining security hardening.
    - An accountant's sign-off of the posting rules (CRM Phase 4).
  - **UK fit:** the ledger is PKR-only, and tax is set up for Pakistan (PRA sales tax and withholding tax). Resolve Q11 before the page promises accounting to UK agencies.
- **`/travel-websites`.** Q2 was answered from the `travel-app` code and its `docs/` folder, and confirmed by the owner on 13 December 2026. The product is a full travel booking and enquiry platform with its own admin panel, not a template.
  - **Available today:**
    - Flight search through Sabre, with passenger details and checkout.
    - Umrah and tour packages, visas, visa consultancy, travel insurance, transport booking, destinations, activities and a blog.
    - Customer accounts with sign-up, Google sign-in and a dashboard.
    - Payment by cash on delivery or at a branch.
    - An admin panel with more than 20 sections, including bookings with status history, packages, SEO, media, reviews and settings.
    - Spam protection on forms, SMTP email, Google Analytics and Google Tag Manager.
  - **Do not claim yet:**
    - Online card payments: Stripe, PayPal and others are planned.
    - Hotel search: it returns placeholder results.
    - Live flight fares on every site: Sabre can be switched off, and the site then shows a fare request form.
    - Website bookings syncing into the CRM: planned, not started.
    - An AI chatbot: the site's chat widget is a guided request form.
  - **Hosting and maintenance terms:** not confirmed yet (see Q5).
  - **Proof points:**
    - EasyTrip (easytrip.com.pk), the live example.
    - Faremakers (website, admin panel, JazzCash payments, cash on delivery).
- **`/travel-chatbot`.**
  - Headline direction: "WhatsApp, Instagram & Facebook chatbot for travel agencies — in development."
  - Explain the planned capabilities **as plans**, not facts.
  - The main CTA is **Join early access**, which goes to `/demo?interest=chatbot`.
  - Offer founding-agency terms (placeholder: "[Founding offer TBC]").
  - Ask: "Tell us which enquiries you'd want automated", to collect requirements.
  - **Never** use present-tense capability claims ("answers your customers 24/7").

### 5.3 Segment pages (`/for/uk-travel-agents`, `/for/umrah-agencies`)

These are short landing pages, used for outreach links and for SEO:

- the segment's specific pains
- which product features solve them
- a relevant FAQ
- a demo CTA

For the Umrah page, the pains are package quotations, group and passenger lists, document collection, instalment payments and hotel and transfer vouchers. Q1 confirms only Umrah and Hajj leads and sales. The CRM's vouchers are accounting vouchers, not hotel or transfer vouchers. **Confirm the rest of the list with the owner before naming any of it.**

### 5.4 Case study `/case-studies/faremakers`

- **Structure:** client → challenge → what we built (website, admin panel, JazzCash, cash-on-delivery; already confirmed in `content/projects.ts`) → results → testimonial.
- **Needs from the owner (Q6):** at least one measurable result, permission to name the testimonial author, and permission to display the logo.
- **Until then:** publish only the confirmed scope, with no invented results.

### 5.5 Data protection `/data-protection`

Cover:

- where CRM data is hosted (Q3)
- how data is encrypted in transit and at rest
- backups
- access control
- that a UK GDPR Data Processing Agreement is available on request
- subprocessors (hosting, email, payment provider)
- how to request deletion and export

**Every statement must describe a real, current practice.**

### 5.6 FAQs

Add a `Travel` category to `content/faqs.ts`. The owner writes or approves the answers. Questions:

- Where is my agency's data stored, and are you UK GDPR compliant?
- Can you customise the CRM to how we work, and how is custom work priced?
- Can you move our data from spreadsheets or another CRM?
- How long does setup take?
- Is there a minimum contract?
- What support do you provide, and when?
- When will the WhatsApp/Instagram/Facebook chatbot be available? (The answer must be honest: early access.)
- Who pays Meta's WhatsApp messaging fees? (Answer once known. Recommended: pass them through at cost.)

**Also update the content test.** `tests/content.test.ts` hard-codes FAQ categories, so add `Travel` to the list it checks.

---

## 6. Pricing (placeholders)

### 6.1 Display rules

- Currency: **GBP only** for the UK launch. Design the data model to allow more currencies later, but **do not build a currency switcher yet**.
- If a price is `null`, show **"Price on request"** with a Book-a-demo link. **Never ship invented numbers.**
- Show "+ VAT" or "inc. VAT" consistently (Q5: is the company VAT-registered?).
- Show the setup fee separately from the monthly fee.
- Price custom work separately ("Customisation quoted after discovery").

### 6.2 Plans

Fill in the `[TBC]` values when the owner confirms them.

| Plan                            | Includes                                                                 | Setup fee              | Monthly              | Annual |
| ------------------------------- | ------------------------------------------------------------------------ | ---------------------- | -------------------- | ------ |
| **CRM Starter**                 | Travel CRM, up to [TBC] users, email support                             | £[TBC]                 | £[TBC]               | £[TBC] |
| **CRM Growth**                  | Travel CRM, up to [TBC] users, onboarding and training, priority support | £[TBC]                 | £[TBC]               | £[TBC] |
| **Travel Website**              | Website build, hosting and care, enquiry forms that feed the CRM         | £[TBC]                 | £[TBC]               | £[TBC] |
| **Agency Bundle** (recommended) | CRM Growth + Travel Website at a bundle discount                         | £[TBC]                 | £[TBC]               | £[TBC] |
| **Chatbot**                     | Early access, founding-agency terms                                      | n/a                    | [Founding offer TBC] | n/a    |
| **Customisation**               | Features built to your requirements                                      | Quoted after discovery | n/a                  | n/a    |

Pricing page FAQ: contract length, cancellation, VAT, Meta messaging fees (for the chatbot), payment methods.

### 6.3 Data model

Add a new `content/pricing.ts` file that follows the repo's zod pattern:

```ts
const price = z.number().positive().nullable(); // null → "Price on request"
export const planSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  product: z.enum(["crm", "website", "bundle", "chatbot", "custom"]),
  status: z.enum(["available", "early-access"]),
  recommended: z.boolean().default(false),
  setupFeeGBP: price,
  monthlyGBP: price,
  annualGBP: price,
  includes: z.array(z.string().min(1)).min(1),
});
```

---

## 7. Demo and early-access form `/demo`

One form handles both demo requests and early-access signups. The `interest` field lets `/demo?interest=chatbot` preselect the chatbot.

### 7.1 Fields

| Field            | Type           | Required | Notes                                                                                                |
| ---------------- | -------------- | -------- | ---------------------------------------------------------------------------------------------------- |
| name             | text ≤100      | ✓        |                                                                                                      |
| email            | email ≤254     | ✓        |                                                                                                      |
| phone / WhatsApp | text ≤40       | ✓        | Label: "Phone or WhatsApp number"                                                                    |
| agencyName       | text ≤150      | ✓        |                                                                                                      |
| country          | select         | ✓        | Default `United Kingdom`                                                                             |
| agencyType       | enum           | ✓        | Independent agency · Homeworker / host-agency member · Umrah & Hajj operator · Tour operator · Other |
| teamSize         | enum           | ✓        | Just me · 2–5 · 6–15 · 16–50 · 50+                                                                   |
| interest         | multi-select   | ✓        | Travel CRM · Travel website · Chatbot (early access) · Customisation                                 |
| currentTools     | text ≤300      | –        | "What do you use today? (e.g. spreadsheets, another CRM)"                                            |
| message          | textarea ≤5000 | –        |                                                                                                      |
| website          | honeypot       | –        | Same as the quote form                                                                               |
| requestId        | uuid           | ✓        | Same as the quote form                                                                               |

### 7.2 Server

- **Route:** add a new `app/api/demo/route.ts` and `lib/demo.ts` (schema plus email body). Copy the patterns from `app/api/quote/route.ts`: same-origin check, size limit, zod validation, honeypot, and `mailer.send` from `lib/mailer.ts` (Zoho SMTP) with a request-ID Message-ID.
- **Rate limiting:** add durable shared limits (Upstash; see `docs/architecture.md` Phase 3), plus Turnstile verification. Apply both to **`/api/quote` as well** (T4).
- **Recipient:** use the same address as the quote form. It must be consistent once T8 is done.
- **Email subject:** `Demo request: <agencyType> — <agencyName>`, with `[EARLY ACCESS]` added when the chatbot is selected.
- **Optional:** store requests in Postgres (a new Prisma model) so early-access demand can be counted. Recommended, but this is the owner's decision (Q8).

### 7.3 Booking

If the owner uses a scheduling tool (Q7), set `NEXT_PUBLIC_BOOKING_URL` and show "Or pick a time directly" next to the form. The config for this already exists in `config/site.ts`.

---

## 8. Technical tickets

| ID      | Sev | Task                                                                                                                                                                                                                                                                                                               | Files                                                        | Acceptance criteria                                                                                                                 |
| ------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| **T1**  | P2  | Fix the lint error. Don't call `setState` synchronously in an effect: read the `key` param during initial state or on the server, or use a lazy initialiser.                                                                                                                                                       | `components/admin/auth-form.tsx`                             | `npm run lint` passes. The admin setup link still fills in the key and strips it from the URL.                                      |
| **T2**  | P2  | Fix the failing content tests: (a) update the service count from 8 to 10, or better, assert that slugs are unique without hard-coding a count; (b) the blog test calls `getPosts()` outside a request scope (`connection()`), so test `listPosts()` from `lib/blog-store` directly instead.                        | `tests/content.test.ts`                                      | `npm run test:content` passes 7/7.                                                                                                  |
| **T3**  | P2  | Run `npm audit fix` for the non-breaking fixes (cross-spawn, minimatch). Track Prisma's `effect` advisory: don't downgrade Prisma via `--force`, wait for an upstream release. Bump `fast-xml-parser` (a devDependency) to ≥5.12.1.                                                                                | `package.json`, lockfile                                     | No critical findings. Build and tests pass. The remaining advisories are documented.                                                |
| **T4**  | P1  | Add rate limiting (Upstash) and Turnstile to `/api/quote` and `/api/demo`. Document the env vars.                                                                                                                                                                                                                  | `app/api/quote/route.ts`, new `app/api/demo/route.ts`, forms | Requests over the limit return 429. Requests without a valid Turnstile token are rejected. The forms still work with JavaScript on. |
| **T5**  | P2  | Make `/` static or cached. Stop calling `connection()` on the homepage path: cache the post list with `unstable_cache` and a `posts` tag (see the caching guide referenced at the top). `refreshBlog()` in `app/admin/actions.ts` already calls `revalidatePath("/")`, so also add `revalidateTag("posts")` there. | `lib/blog.ts`, `app/admin/actions.ts`, `app/page.tsx`        | The build shows `/` as static or ISR, not `ƒ`. Publishing a post in the admin updates the homepage.                                 |
| **T6**  | P1  | Add a default Open Graph image (`app/opengraph-image.tsx` or `.png`; see `01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`). Product pages get their own.                                                                                                                               | `app/`                                                       | Sharing `/` and `/travel-crm` in WhatsApp and LinkedIn shows a branded preview.                                                     |
| **T7**  | P1  | Analytics (GA4 or a privacy-friendly alternative) that **loads only after consent**, with consent denied by default and withdrawable (this follows `docs/architecture.md` Phase 4). Add `GOOGLE_SITE_VERIFICATION` to the metadata.                                                                                | `app/layout.tsx`, new consent component                      | No analytics requests before consent. Events fire after consent (§10).                                                              |
| **T8**  | P2  | Use one public email address: choose `info@` or `support@`, then put it in `config/site.ts` and reference it everywhere.                                                                                                                                                                                           | `config/site.ts`, `lib/quote.ts`, `app/api/quote/route.ts`   | `grep -r "@aimdigitallimited"` shows the address in one place only.                                                                 |
| **T9**  | P1  | Add every new route to the sitemap and give each page its own `metadata` (title, description, canonical).                                                                                                                                                                                                          | `app/sitemap.ts`, new pages                                  | `/sitemap.xml` lists every new route. Each page has a unique title and description.                                                 |
| **T10** | P2  | Add an `Organization` JSON-LD to the layout. Add `SoftwareApplication` to `/travel-crm`, with `offers` **only when the price is not null**. Add no review or rating markup. Extend the `JsonLd` type union.                                                                                                        | `lib/schema/json-ld.tsx`, layout, product pages              | The pages pass Google's Rich Results Test.                                                                                          |
| **T11** | P2  | Update the stale docs: the service count in `docs/architecture.md`, and the README routes.                                                                                                                                                                                                                         | `docs/`, `README.md`                                         | The docs match the code.                                                                                                            |

### Content and trust tickets

| ID     | Sev | Task                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Acceptance criteria                                                                                                                            |
| ------ | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **C1** | P0  | Only show logos where `permissionConfirmed: true`. Delete the "permissions to be confirmed" line. Ask each client for permission (Q6).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | No public text about pending permissions.                                                                                                      |
| **C2** | P1  | Move BusyBees out of the "Businesses we've worked with" logo cloud. Keep it on `/work` with its existing "director experience" label.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | The logo cloud shows only AIM Digital clients.                                                                                                 |
| **C3** | P1  | Get team photos and LinkedIn URLs, and confirm business hours and response time. This resolves the TODO at `config/site.ts:144`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `leadership` entries are complete. The TODO is removed.                                                                                        |
| **C4** | P1  | Write the Faremakers case study with owner-supplied results and a named testimonial.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `/case-studies/faremakers` is published with only confirmed content.                                                                           |
| **C5** | P1  | Remove `standardHourlyRate` from the hero and homepage. Keep the hourly pricing on `/services/*` for agency work, if the owner wants it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | No hourly rate on travel pages.                                                                                                                |
| **C7** | P1  | ✅ **Built 11 Dec 2026.** Run `npm run db:deploy` on each database before deploying. **Manage case studies from the admin panel** (owner request). Add a `CaseStudy` Prisma model with these fields: client (references `clients`), title, slug, challenge, solution, results, testimonial, products/services, cover image, draft/published status, version. Copy the blog's admin pattern (`lib/blog-store.ts`, `app/admin/(dashboard)/posts/*`, `saveBlogAction`): optimistic versioning, zod validation, `revalidatePath`. Public routes: `/case-studies` and `/case-studies/[slug]`, added to the sitemap. Needs a new migration (`npm run db:migrate`), so agree it with the owner before running it against a shared database. | The admin can create, edit, publish and delete a case study, and the public page updates without a rebuild. Only published studies are listed. |
| **C6** | P1  | Update the root `metadata` (title and description) in `app/layout.tsx` to the travel positioning, e.g. "AIM Digital, Travel CRM & Websites for UK Travel Agencies".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | The new title and description are live.                                                                                                        |

---

## 9. Roadmap and ticket order

Every phase must meet this definition of done:

- `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:content` and `npm run test:quote` all pass
- no unconfirmed claims
- the chatbot is labelled "early access" everywhere
- new routes are in the sitemap
- the pages work on mobile and pass basic accessibility checks (keyboard, focus, contrast, alt text)

### Phase 0: Housekeeping (≈1–2 days)

T1, T2, T3, T8, C1, C2.

**Status: done (11 Dec 2026).**

- **T1:** the setup key is written to the input's `defaultValue` in the effect, with no `setState`.
- **T2:** 7/7 tests pass. The blog test now reads `readBlogFiles()` instead of the live database.
- **T3:** cross-spawn, minimatch and fast-xml-parser are fixed. The 3 "high" entries are one advisory, Prisma's `effect` dependency: Prisma 7.10.1 pins `effect@3.20.0`. Re-check when Prisma 7.x ships a fix.
- **T8:** `support@` everywhere, from `site.email`.
- **C1:** logo permission is set per client in `content/testimonials.ts`. Confirmed by the owner for everyone except Samir & Aly, which shows a name only. The public note is removed. EasyTrip, Infinite Journey and JanSport were added in the owner's order.
- **C2:** superseded. The owner listed BusyBees Dubai as a client to display, so it stays in the logo cloud.

### Phase 1: UK travel launch (MVP)

**Blocked on:**

- Q4, for `/travel-chatbot`.
- Q11, for the accounting claims on `/travel-crm`.

Q1 and Q2 were answered on 13 December 2026, so `/travel-websites` and the feature lists in `content/products.ts` can start now.

1. `content/products.ts` and `content/pricing.ts`, with zod schemas and placeholder prices
2. The shared `ProductPage` component, then `/travel-crm`, `/travel-websites` and `/travel-chatbot`
3. `/pricing`
4. `/demo` and `/api/demo` (with T4)
5. The homepage rewrite (§5.1), the navigation change (§4.2), C5 and C6
6. T6 (OG images) and T9 (sitemap and metadata)

### Phase 2: Trust and measurement

T7 (analytics with consent) and the events in §10, plus `/data-protection`, the Travel FAQs, C3, C4 and C7 (case studies managed from the admin panel), T10 (JSON-LD) and T5 (homepage caching).

### Phase 3: Content and SEO

- **Segment pages:** `/for/uk-travel-agents` and `/for/umrah-agencies`.
- **Blog posts targeting the UK keywords in §11:** one per fortnight, published through the existing admin.
- **Comparison pages** (e.g. "Travel CRM alternatives for UK agencies"). They must be factual and dated, and cite the competitor's public sources.
- **Travel templates and a free lead magnet** (for example a travel quotation or invoice template), sold or given away through the shop: S5 and S7 in [§14](#14-digital-products-shop).

### Later: international expansion

Add a currency field to the plans, regional landing pages (`/for/uae-travel-agencies` and others) and local payment methods. Start only after the UK has 5 or more paying agencies.

---

## 10. Analytics events (after consent)

| Event                     | Trigger                                   | Parameters                               |
| ------------------------- | ----------------------------------------- | ---------------------------------------- |
| `demo_request_submitted`  | `/api/demo` succeeds                      | `agency_type`, `team_size`, `interest[]` |
| `early_access_submitted`  | Demo form succeeds with chatbot selected  | `agency_type`                            |
| `quote_request_submitted` | `/api/quote` succeeds                     | `service`                                |
| `cta_click`               | Any "Book a demo" or "See pricing" button | `location`, `label`                      |
| `whatsapp_click`          | WhatsApp link clicked                     | `location`                               |
| `pricing_view`            | `/pricing` viewed                         | (none)                                   |

**Funnel to report each month:** visits → demo requests → demos held → pilots → paying agencies.

The last three steps are tracked outside the site, in the sales sheet or CRM.

---

## 11. UK SEO starting list

Check the search volume of each term with a keyword tool before writing. Each term maps to a page.

| Term (to validate)                                     | Target page                                      |
| ------------------------------------------------------ | ------------------------------------------------ |
| travel agency CRM UK / CRM for travel agents           | `/travel-crm`                                    |
| travel agent website design UK                         | `/travel-websites`                               |
| Umrah travel agency software / Umrah CRM               | `/for/umrah-agencies`                            |
| homeworking travel agent software                      | `/for/uk-travel-agents`                          |
| WhatsApp chatbot for travel agency                     | `/travel-chatbot`                                |
| how to manage travel enquiries / travel quote template | blog posts and the shop's travel templates (§14) |

---

## 12. Competitor notes

| Competitor                        | Market             | Verified facts (source: their public site, 11 Dec 2026)                                                                                                                                                                                   | What we do differently                                                                 |
| --------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Travel Connect (travelconnect.pk) | Pakistan, some UAE | Travel CRM & Accounting "From USD 20 Per Month"; Umrah Manager USD 5–10/month (billed annually). FAQ: no WhatsApp or social integration, and customisation "not possible". No demo or trial, no named clients, no public contact details. | Customisation, a UK company, a named team, a website product, a chatbot on the roadmap |
| Others to research for the UK     | UK, global         | Not yet reviewed. Candidates: Travefy, TravelJoy, Tern, Inspiretec, Dolphin Dynamics, TravelCarma                                                                                                                                         | Fill this in before writing any comparison pages                                       |

---

## 13. Open questions for the owner (blocking items marked ●)

| #     | Question                                                                                                                                                                                                               | Blocks                                        |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Q1    | ✅ Answered 13 Dec 2026: the CRM feature lists in §5.2                                                                                                                                                                 | Phase 1 `/travel-crm`                         |
| Q2    | ✅ Answered 13 Dec 2026: the website feature lists in §5.2. Hosting and maintenance terms moved to Q5                                                                                                                  | Phase 1 `/travel-websites`                    |
| Q3    | Where is CRM data hosted (UK, EU or elsewhere)? Which subprocessors are used? Is a DPA available?                                                                                                                      | `/data-protection`                            |
| ● Q4  | Chatbot: which channel comes first? Rough target date? What are the founding-agency terms?                                                                                                                             | Phase 1 `/travel-chatbot`                     |
| Q5    | Prices for each plan in §6.2, VAT registration, contract length, cancellation terms, and website hosting and maintenance terms                                                                                         | `/pricing` (placeholders until answered)      |
| Q6    | Faremakers results, the testimonial author's name, and logo permission for each client                                                                                                                                 | C1, C4                                        |
| Q7    | Do you use a scheduling tool (Calendly or similar)?                                                                                                                                                                    | §7.3                                          |
| Q8    | Should demo and early-access requests be stored in the database, or only emailed?                                                                                                                                      | §7.2                                          |
| Q9    | ✅ Answered 13 Dec 2026: the store runs on Payhip at shop.aimdigitallimited.co.uk. The plan is in §14, and S6 links the two sites.                                                                                     | Phase 3                                       |
| Q10   | ✅ Answered: `support@` everywhere.                                                                                                                                                                                    | T8                                            |
| ● Q11 | The CRM ledger is PKR-only and set up for Pakistani tax. Should GBP and VAT be added before onboarding UK agencies, or should the CRM be sold in Pakistan first while the UK pages lead with leads, sales and reports? | Phase 1 `/travel-crm`, the first market in §1 |
| Q12   | Which travel templates should the shop sell? Which are free lead magnets and which are paid, and at what prices?                                                                                                       | S5 in §14                                     |

---

## 14. Digital-products shop

This section answers Q9. The shop is a separate site at **shop.aimdigitallimited.co.uk**, run on **Payhip** with a custom domain. It isn't in this repo. Most tickets below are done in the Payhip dashboard, Google Search Console or the domain's DNS. Only S6 changes this repo, and S7 uses its blog admin.

### 14.1 Current state (checked 13 Dec 2026)

- **Products.** The shop's sitemap lists 3 products: a vehicle bill of sale template, an editable business letterhead and an invoice template (Word and Excel). The sitemap has 7 URLs in all.
- **What the custom domain gives us.** Readable product URLs (for example `/b/invoice-template-word-excel-editable`) and a `sitemap.xml` that Payhip regenerates every 24 hours.
- **robots.txt** points to Payhip's own sitemap index (`payhip.com/sitemap/sitemap_index.xml`), not to the shop's sitemap.
- **Possible crawl problem.** An automated, logged-out request for each shop page got a `307` redirect to a Payhip sign-in page (`payhip.com/global-identity`). We don't know yet what Googlebot receives (S1). If Google gets the same redirect, no shop page can rank.
- **Payhip's SEO controls are limited.** Its help pages ([Optimize SEO](https://help.payhip.com/article/218-optimize-seo), [Blogs](https://help.payhip.com/article/148-blogs)) name only these: product titles and descriptions, the product URL, product image alt text, an SEO description for the "All Products" collection, a meta title for custom pages, and a blog with a custom URL and image alt text for each post. They don't mention structured data, Google Analytics, Search Console verification or a meta description for blog posts.

### 14.2 Strategy

1. **Don't compete on generic templates.** Microsoft, Canva, Xero, Zoho and large free-template sites dominate searches like "invoice template" and "letterhead template". Three products won't rank there.
2. **Build a travel-agency range.** For example: a travel agency invoice template, a travel quotation template, an Umrah package quotation template, an itinerary template for travel agents and a booking form template. Fewer sites compete for these searches, and the buyers are the people we want for the CRM. This is the Phase 3 lead magnet.
3. **Rank on the main site, sell on Payhip.** Write the search-targeted content as blog posts on aimdigitallimited.co.uk, where we control metadata, structured data and Open Graph images. Each post links to the Payhip product. Payhip's blog has no meta description field, so it's the weaker place to rank.
4. **Turn template buyers into CRM leads.** Each travel template's description links to `/travel-crm`, for example "Outgrown the spreadsheet? See the Travel CRM".
5. **The rules in §1 apply to the shop too.** No unconfirmed claims and no invented reviews.

### 14.3 Tickets

Work through these in order. S1 comes first: if Google can't crawl the shop, nothing else here changes its rankings. S1–S4 and S6 can start now, because they don't depend on Phase 1. S5 and S7 belong to Phase 3.

| ID     | Task                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Where                                                    | Acceptance criteria                                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S1** | In Google Search Console, verify a **Domain property** for `aimdigitallimited.co.uk` with a DNS TXT record. It covers the shop subdomain and the main site. Then run **URL Inspection** (live test) on a product page. If Googlebot also gets the redirect to the Payhip sign-in page, raise it with Payhip support. With a Domain property, the `GOOGLE_SITE_VERIFICATION` meta tag in T7 becomes optional.                                                                                                                                                | DNS, Search Console                                      | The Domain property is verified. The live test shows a product page as indexable, with the product content in the rendered HTML.                                  |
| **S2** | Submit `https://shop.aimdigitallimited.co.uk/sitemap.xml` in Search Console, because the shop's robots.txt doesn't point to it.                                                                                                                                                                                                                                                                                                                                                                                                                             | Search Console                                           | Search Console reads the sitemap without errors and lists its URLs as discovered.                                                                                 |
| **S3** | Fill in Payhip's SEO settings. (a) Put the search phrase in each product title. (b) Write a unique description for each product: what's included, file formats, which software opens it, who it's for, and a short FAQ. (c) Add alt text to every product image (the product's Advanced Options → cog icon). (d) Set an SEO description on the "All Products" collection (Advanced Options → "Edit collection page SEO description"); otherwise Payhip uses the "About me" text. (e) Set a meta title on each custom page (cog icon → Page Settings → SEO). | Payhip dashboard                                         | Every product has its own title, a description with no text copied from another product, and alt text on every image. The collection has its own SEO description. |
| **S4** | Check the UK name for the vehicle bill of sale. UK buyers usually search "car sale receipt" or "private car sale agreement". In England and Wales, a "bill of sale" is also a loan secured on goods (logbook loans). Compare search volumes before renaming.                                                                                                                                                                                                                                                                                                | Payhip dashboard                                         | The product title and URL use the term with the higher UK search volume.                                                                                          |
| **S5** | Publish the travel-agency templates from §14.2. The owner chooses which templates to make, which are free and which are paid (Q12). Each description links to `/travel-crm` once that page exists.                                                                                                                                                                                                                                                                                                                                                          | Payhip dashboard                                         | At least 3 travel templates are live, and each links to the CRM page.                                                                                             |
| **S6** | Link the two sites. Add `shopUrl` to `site` in `config/site.ts` and a "Templates shop" link to the footer. In Payhip's store builder, add a header link back to aimdigitallimited.co.uk (Header → Navigation Links). **Main site built 13 Dec 2026:** the footer link opens in a new tab and keeps the referrer, so the shop's analytics can see visits from the main site. **Still to do:** the Payhip header link.                                                                                                                                        | `config/site.ts`, `components/layout/footer.tsx`, Payhip | The main site's footer links to the shop, and the shop's header links to the main site.                                                                           |
| **S7** | Write a blog post on the main site for each travel template, targeting its search phrase (for example "travel quotation template"). Publish them through the existing admin, as part of the Phase 3 schedule.                                                                                                                                                                                                                                                                                                                                               | Blog admin                                               | Every travel template has a matching post that links to its Payhip page.                                                                                          |
| **S8** | Optional. Ask buyers to review the product on Payhip, and consider Payhip's affiliate programme for links and sales. Later, list the templates on Etsy and pin them on Pinterest.                                                                                                                                                                                                                                                                                                                                                                           | Payhip, other channels                                   | The products show only reviews from real buyers.                                                                                                                  |
