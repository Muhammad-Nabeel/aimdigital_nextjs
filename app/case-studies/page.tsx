import type { Metadata } from "next";
import Link from "next/link";
import { getCaseStudies } from "@/lib/case-studies";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CaseStudyCard } from "@/components/cards";
import { CTABanner } from "@/components/cta-banner";

export const metadata: Metadata = {
  title: "Case studies",
  description:
    "How AIM Digital has helped clients: the challenge, what we built and the results.",
  alternates: { canonical: "/case-studies" },
};

export default async function CaseStudiesPage() {
  const studies = await getCaseStudies();
  return (
    <Section>
      <Breadcrumbs items={[{ label: "Case studies", href: "/case-studies" }]} />
      <p className="eyebrow">Client results</p>
      <h1 className="section-title">Case studies</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        The challenge, what we built and what changed for our clients.
      </p>
      {studies.length > 0 ? (
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {studies.map((study) => (
            <CaseStudyCard key={study.id} study={study} />
          ))}
        </div>
      ) : (
        <p className="mt-12 rounded-3xl border border-dashed border-border p-10 text-center text-muted-foreground">
          Our first case studies are on their way. Meanwhile,{" "}
          <Link href="/work" className="text-primary underline">
            explore our work
          </Link>
          .
        </p>
      )}
      <CTABanner />
    </Section>
  );
}
