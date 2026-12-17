import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Clock } from "lucide-react";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProjectCard, StatusBadge } from "@/components/cards";
import { FAQAccordion } from "@/components/faq-accordion";
import { FAQSchema } from "@/components/faq-schema";
import { Button } from "@/components/ui/button";
import { PlanSummary } from "@/components/products/plan-summary";
import { ProductCTA } from "@/components/products/product-cta";
import { DemoLinkForm } from "@/components/products/demo-link-form";
import { demoUrl } from "@/config/site";
import { faqs } from "@/content/faqs";
import { plans } from "@/content/pricing";
import { problems } from "@/content/problems";
import { getProduct, products, type ProductFeature } from "@/content/products";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
async function loadProduct(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  return product;
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const product = await loadProduct(params);
  return pageMetadata({
    title: product.title,
    description: product.description,
    path: `/products/${product.slug}`,
  });
}

function FeatureItem({ feature }: { feature: ProductFeature }) {
  return (
    <li className="flex gap-3">
      {feature.status === "available" ? (
        <Check
          className="mt-1 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
      ) : (
        <Clock
          className="mt-1 size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      )}
      <div>
        <p className="flex flex-wrap items-center gap-2 font-medium">
          {feature.title}
          {feature.status === "in-development" && (
            <StatusBadge status="in-development" />
          )}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {feature.description}
        </p>
      </div>
    </li>
  );
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const product = await loadProduct(params);
  const earlyAccess = product.status === "early-access";
  // Live products offer a link to their demo; the chatbot has none yet.
  const demoProduct =
    earlyAccess || product.slug === "travel-chatbot" ? undefined : product.slug;
  const solved = problems
    .filter((problem) => problem.products.includes(product.slug))
    .map((problem) => ({
      problem,
      features: product.features.filter((feature) =>
        feature.problems.includes(problem.id),
      ),
    }));
  const questions = faqs.filter(
    (faq) =>
      faq.category === product.faqCategory &&
      (!faq.relatedProducts || faq.relatedProducts.includes(product.slug)),
  );
  const productPlans = plans.filter((plan) =>
    product.planIds.includes(plan.id),
  );
  const proofProjects = projects.filter((project) =>
    product.proof.projectSlugs.includes(project.slug),
  );
  const hasProof = proofProjects.length > 0 || product.proof.liveUrl;
  // Features not already listed under a problem.
  const otherFeatures = product.features.filter(
    (feature) => feature.problems.length === 0,
  );
  return (
    <Section>
      <Breadcrumbs
        items={[
          { label: "Products", href: "/products" },
          { label: product.name, href: `/products/${product.slug}` },
        ]}
      />
      <div className="flex flex-wrap items-center gap-3">
        <p className="eyebrow">{product.name}</p>
        <StatusBadge status={product.status} />
      </div>
      <h1 className="section-title max-w-4xl">{product.title}</h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
        {product.answer}
      </p>
      {demoProduct ? (
        <div className="mt-8 max-w-2xl rounded-2xl border border-border bg-card p-6">
          <p className="text-lg font-semibold">See it live</p>
          <p className="mb-4 mt-1 text-sm text-muted-foreground">
            Leave your email and we’ll send you a direct link to our demo{" "}
            {product.name}.
          </p>
          <DemoLinkForm product={demoProduct} />
        </div>
      ) : (
        <Button asChild className="mt-8">
          <a href={demoUrl}>
            Join early access <ArrowUpRight className="size-4" />
          </a>
        </Button>
      )}

      <section className="mt-16 grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-border p-7">
          <h2 className="text-2xl font-semibold">Who is it for?</h2>
          <ul className="mt-5 list-disc space-y-2 pl-5 text-muted-foreground">
            {product.audience.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-muted p-7">
          <h2 className="text-2xl font-semibold">How is it delivered?</h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            {product.delivery}
          </p>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-3xl font-semibold">
          {earlyAccess
            ? "Which problems will it solve?"
            : "Which problems does it solve?"}
        </h2>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {solved.map(({ problem, features }) => (
            <article
              key={problem.id}
              className="rounded-2xl border border-border bg-card p-7"
            >
              <h3 className="text-lg font-semibold leading-snug">
                “{problem.problem}”
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {problem.detail}
              </p>
              <ul className="mt-5 space-y-4 border-t border-border pt-5">
                {features.map((feature) => (
                  <FeatureItem key={feature.title} feature={feature} />
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {otherFeatures.length > 0 && (
        <section className="mt-16">
          <h2 className="text-3xl font-semibold">What else is included?</h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {otherFeatures.map((feature) => (
              <FeatureItem key={feature.title} feature={feature} />
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16 rounded-2xl border border-border p-7">
        <h2 className="text-2xl font-semibold">
          {earlyAccess ? "How can you shape it?" : "What can we customise?"}
        </h2>
        <ul className="mt-5 list-disc space-y-2 pl-5 text-muted-foreground">
          {product.customisation.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Screenshots (roadmap §5.2 item 5) wait for real product images: never mock-ups. */}

      {hasProof && (
        <section className="mt-16">
          <h2 className="mb-6 text-3xl font-semibold">
            Where can I see it working?
          </h2>
          {product.proof.liveUrl && product.proof.liveLabel && (
            <p className="mb-8 text-muted-foreground">
              See a live example:{" "}
              <a
                href={product.proof.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline"
              >
                {product.proof.liveLabel} ↗
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          )}
          {proofProjects.length > 0 && (
            <div className="grid gap-8 md:grid-cols-3">
              {proofProjects.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          )}
        </section>
      )}

      <PlanSummary plans={productPlans} earlyAccess={earlyAccess} />

      {questions.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-3xl font-semibold">
            What else should you know?
          </h2>
          <FAQAccordion items={questions} />
          <FAQSchema items={questions} />
        </section>
      )}

      <p className="mt-10">
        <Link href="/products" className="text-primary underline">
          See all our travel products
        </Link>
      </p>

      <ProductCTA
        earlyAccess={!demoProduct}
        product={demoProduct}
        title={
          demoProduct
            ? `See ${product.name} live.`
            : "Help shape the travel chatbot."
        }
      />
    </Section>
  );
}
