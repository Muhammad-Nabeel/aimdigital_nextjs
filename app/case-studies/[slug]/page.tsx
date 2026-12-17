import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCaseStudy } from "@/lib/case-studies";
import { renderMarkdown } from "@/lib/mdx";
import { clients } from "@/content/testimonials";
import { services } from "@/content/services";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ClientLogo } from "@/components/cards";
import { CTABanner } from "@/components/cta-banner";
import { buttonVariants } from "@/components/ui/button";
import { openGraphDefaults, seoTitle } from "@/lib/seo";
// Case studies are edited in /admin, so this route renders per request
// (getCaseStudies() calls connection()); unknown slugs 404 in studyFrom.
async function studyFrom(params: Promise<{ slug: string }>) {
  const study = await getCaseStudy((await params).slug);
  if (!study) notFound();
  return study;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const study = await studyFrom(params);
  return {
    title: seoTitle(study.title),
    description: study.summary,
    alternates: { canonical: `/case-studies/${study.slug}` },
    openGraph: {
      ...openGraphDefaults,
      type: "article",
      url: `/case-studies/${study.slug}`,
      title: study.title,
      description: study.summary,
      publishedTime: study.date,
      ...(study.cover && {
        images: [{ url: study.cover.src, alt: study.cover.alt }],
      }),
    },
  };
}
export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const study = await studyFrom(params);
  const rendered = await renderMarkdown(study.content);
  const website =
    study.clientWebsite ??
    clients.find((client) => client.name === study.client)?.website;
  const related = services.filter((service) =>
    study.services.includes(service.slug),
  );
  return (
    <Section>
      <Breadcrumbs
        items={[
          { label: "Case studies", href: "/case-studies" },
          { label: study.title, href: `/case-studies/${study.slug}` },
        ]}
      />
      <header className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <p className="eyebrow">{study.industry}</p>
          <h1 className="section-title">{study.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {study.summary}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-white p-5">
            <ClientLogo name={study.client} />
          </div>
          <p className="mt-4 text-sm font-semibold">{study.client}</p>
          {website && website !== study.liveUrl && (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-sm text-primary underline underline-offset-4"
            >
              Visit website
              <span className="sr-only"> (opens in a new tab)</span> ↗
            </a>
          )}
          {study.liveUrl && (
            <a
              href={study.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ className: "mt-4 w-full" })}
            >
              View live project
              <span className="sr-only"> (opens in a new tab)</span> ↗
            </a>
          )}
        </div>
      </header>
      {study.cover && (
        <Image
          src={study.cover.src}
          alt={study.cover.alt}
          width={1600}
          height={900}
          sizes="(max-width: 1024px) 100vw, 768px"
          className="mt-10 w-full max-w-3xl rounded-2xl border border-border"
        />
      )}
      {study.results.length > 0 && (
        <section className="mt-10 max-w-3xl rounded-2xl bg-muted p-7">
          <h2 className="text-xl font-semibold">Key results</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-muted-foreground">
            {study.results.map((result, index) => (
              <li key={index}>{result}</li>
            ))}
          </ul>
        </section>
      )}
      <article className="article-body mt-10 max-w-3xl">
        {rendered.body}
      </article>
      {study.testimonial && (
        <figure className="mt-12 max-w-3xl rounded-3xl border border-border bg-muted/50 p-7 sm:p-10">
          <blockquote className="text-lg leading-relaxed">
            <p>“{study.testimonial.quote}”</p>
          </blockquote>
          <figcaption className="mt-5 text-sm font-semibold">
            {study.testimonial.author}
          </figcaption>
        </figure>
      )}
      {related.length > 0 && (
        <nav aria-label="Related services" className="mt-12">
          <h2 className="mb-4 text-2xl font-semibold">Services used</h2>
          <div className="flex flex-wrap gap-3">
            {related.map((service) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="rounded-full border border-border px-4 py-3 text-sm text-primary"
              >
                {service.shortTitle} ↗
              </Link>
            ))}
          </div>
        </nav>
      )}
      <CTABanner />
    </Section>
  );
}
