import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ServiceCard } from "@/components/cards";
import { CTABanner } from "@/components/cta-banner";
import { services } from "@/content/services";
import { ServiceShowcase } from "@/components/service-showcase";
export const metadata: Metadata = {
  title: "Software, e-commerce and digital marketing services",
  description:
    "Explore AIM Digital services across AI-powered development, SaaS, digital products, search, digital marketing, marketplaces, commerce, copywriting and support.",
  alternates: { canonical: "/services" },
};
export default function ServicesPage() {
  return (
    <Section>
      <Breadcrumbs items={[{ label: "Services", href: "/services" }]} />
      <p className="eyebrow">Other services</p>
      <h1 className="section-title">
        Websites, software and marketing
        <br />
        for any business.
      </h1>
      <p className="mb-12 mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Alongside our{" "}
        <Link href="/products" className="text-primary underline">
          travel software
        </Link>
        , we help any business with services from a focused technical fix to a
        new digital platform.
      </p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((service, index) => (
          <ServiceCard key={service.slug} service={service} index={index} />
        ))}
      </div>
      {services
        .filter((service) => service.showcase)
        .map((service) => (
          <ServiceShowcase
            key={service.slug}
            showcase={service.showcase}
            compact
          />
        ))}
      <CTABanner />
    </Section>
  );
}
