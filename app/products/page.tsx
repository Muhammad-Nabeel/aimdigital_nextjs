import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProblemCard, ProductCard, StatusBadge } from "@/components/cards";
import { FAQAccordion } from "@/components/faq-accordion";
import { FAQSchema } from "@/components/faq-schema";
import { Button } from "@/components/ui/button";
import { BuiltAroundYou } from "@/components/products/built-around-you";
import { PlanSummary } from "@/components/products/plan-summary";
import { ProductCTA, seeItLiveId } from "@/components/products/product-cta";
import { faqs } from "@/content/faqs";
import { plans } from "@/content/pricing";
import { problems } from "@/content/problems";
import { products } from "@/content/products";

export const metadata: Metadata = {
  title: "Travel agency software: CRM and booking websites",
  description:
    "Travel agency software that fits how you work: a travel CRM and booking websites, customised to your agency. WhatsApp and social chatbot in early access.",
  alternates: { canonical: "/products" },
};

// How the products fit together (roadmap §15.5 item 4). Planned parts say so.
const flow = [
  {
    product: "Travel Website",
    status: "available" as const,
    text: "Brings in enquiries and bookings from your own branded website.",
  },
  {
    product: "Travel CRM",
    status: "available" as const,
    text: "Manages every lead, sale and report in one place. Website enquiries can go straight to its inbox today. Sending full website bookings to the CRM is planned.",
  },
  {
    product: "Travel Chatbot",
    status: "early-access" as const,
    text: "Planned for WhatsApp, Instagram and Facebook enquiries. In development, not available yet.",
  },
];

const needs = [
  {
    need: "Organise leads, sales and reports",
    answer: "Travel CRM",
    href: "/products/travel-crm",
  },
  {
    need: "Take enquiries and bookings online",
    answer: "Travel Website",
    href: "/products/travel-websites",
  },
  {
    need: "Both",
    answer: "Agency Bundle: the CRM and the website, supported by one team",
    href: null,
  },
];

export default function ProductsPage() {
  const travelFaqs = faqs.filter((faq) => faq.category === "Travel");
  const teaserPlans = plans.filter((plan) =>
    ["crm-growth", "travel-website", "agency-bundle"].includes(plan.id),
  );
  return (
    <Section>
      <Breadcrumbs items={[{ label: "Products", href: "/products" }]} />
      <p className="eyebrow">Software for travel agencies</p>
      <h1 className="section-title max-w-4xl">
        Travel software that fits how your agency works.
      </h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
        A travel CRM and agency booking websites, customised to your workflow.
        WhatsApp and social chatbot in early access.
      </p>
      <Button asChild className="mt-8">
        <a href={`#${seeItLiveId}`}>
          See it live <ArrowDown className="size-4" />
        </a>
      </Button>

      <section className="mt-20" aria-labelledby="problems-heading">
        <h2 id="problems-heading" className="text-3xl font-semibold">
          Which problems do we solve?
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
          The problems travel agencies tell us about, and how our software fixes
          each one.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {problems.map((problem) => (
            <ProblemCard key={problem.id} problem={problem} />
          ))}
        </div>
      </section>

      <section className="mt-20" aria-labelledby="products-heading">
        <h2 id="products-heading" className="text-3xl font-semibold">
          Our products
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl font-semibold">How do they work together?</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {flow.map((step, index) => (
            <li key={step.product} className="border-t border-border pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="eyebrow">0{index + 1}</p>
                <StatusBadge status={step.status} />
              </div>
              <h3 className="mt-3 text-xl font-semibold">{step.product}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl font-semibold">Which do I need?</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Which product fits your need</caption>
            <thead>
              <tr className="bg-muted">
                <th scope="col" className="p-4">
                  If you want to…
                </th>
                <th scope="col" className="p-4">
                  Choose
                </th>
              </tr>
            </thead>
            <tbody>
              {needs.map((row) => (
                <tr key={row.need} className="border-b border-border">
                  <th scope="row" className="p-4 font-medium">
                    {row.need}
                  </th>
                  <td className="p-4 text-muted-foreground">
                    {row.href ? (
                      <Link href={row.href} className="text-primary underline">
                        {row.answer}
                      </Link>
                    ) : (
                      row.answer
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <BuiltAroundYou />

      <PlanSummary plans={teaserPlans} />

      <section className="mt-16">
        <h2 className="mb-6 text-3xl font-semibold">
          What do agencies ask us?
        </h2>
        <FAQAccordion items={travelFaqs} />
        <FAQSchema items={travelFaqs} />
      </section>

      <ProductCTA title="See our software live." />
    </Section>
  );
}
