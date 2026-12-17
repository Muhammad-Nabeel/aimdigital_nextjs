import Image from "next/image";
import {
  ArrowUpRight,
  Code2,
  Search,
  ChartNoAxesCombined,
  Store,
  Sparkles,
  ShoppingCart,
  PenTool,
  LifeBuoy,
  Layers,
  Package,
  Users,
  Globe,
  MessageSquare,
} from "lucide-react";
import type { Service } from "@/content/services";
import { getProduct, type Product } from "@/content/products";
import type { Problem } from "@/content/problems";
import { cn } from "@/lib/utils";

import type { Project } from "@/content/projects";
import { findPublicClient, type ClientLogo as Logo } from "@/lib/clients";
import type { CaseStudy } from "@/lib/case-studies";
import Link from "next/link";
const icons = {
  code: Code2,
  search: Search,
  chart: ChartNoAxesCombined,
  store: Store,
  sparkles: Sparkles,
  cart: ShoppingCart,
  pen: PenTool,
  support: LifeBuoy,
  layers: Layers,
  package: Package,
  users: Users,
  globe: Globe,
  message: MessageSquare,
};
export function ServiceCard({
  service,
  index,
}: {
  service: Service;
  index: number;
}) {
  const Icon = icons[service.icon];
  return (
    <article className="group rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/50">
      <div className="mb-8 flex items-center justify-between">
        <Icon className="size-7 text-primary" />
        <span className="font-mono text-xs text-muted-foreground">
          0{index + 1}
        </span>
      </div>
      <h3 className="text-xl font-semibold tracking-tight">
        {service.shortTitle}
      </h3>
      <p className="mb-6 mt-3 text-sm leading-7 text-muted-foreground">
        {service.description}
      </p>
      <Link
        href={`/services/${service.slug}`}
        className="inline-flex items-center gap-2 text-sm font-semibold"
      >
        Explore {service.shortTitle.toLowerCase()}{" "}
        <ArrowUpRight className="size-4 text-primary" />
      </Link>
    </article>
  );
}
// Products and problems say plainly whether something works today (roadmap §1, rule 2).
const badgeStyles = {
  available: "border-primary/30 bg-primary/10 text-primary",
  "early-access":
    "border-amber-600/40 bg-amber-100 text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200",
  "in-development":
    "border-amber-600/40 bg-amber-100 text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200",
};
const badgeLabels = {
  available: "Available",
  "early-access": "Early access",
  "in-development": "Planned",
};
export function StatusBadge({
  status,
  className,
}: {
  status: keyof typeof badgeStyles;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-semibold",
        badgeStyles[status],
        className,
      )}
    >
      {badgeLabels[status]}
    </span>
  );
}
export function ProblemCard({ problem }: { problem: Problem }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-7">
      <StatusBadge status={problem.status} className="self-start" />
      <h3 className="mt-5 text-lg font-semibold leading-snug tracking-tight">
        “{problem.problem}”
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {problem.detail}
      </p>
      <p className="mt-5 border-t border-border pt-5 text-xs font-semibold uppercase tracking-widest text-primary">
        How we solve it
      </p>
      <p className="mt-2 text-sm leading-relaxed">{problem.solution}</p>
      <ul className="mt-auto flex flex-wrap gap-x-5 pt-5">
        {problem.products.map((slug) => {
          const product = getProduct(slug);
          if (!product) throw new Error(`Unknown product ${slug}`);
          return (
            <li key={slug}>
              <Link
                href={`/products/${slug}`}
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
              >
                See {product.name}
                <ArrowUpRight className="size-4 text-primary" />
              </Link>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
export function ProductCard({ product }: { product: Product }) {
  const Icon = icons[product.icon];
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-7 transition-colors hover:border-primary/50">
      <div className="mb-8 flex items-center justify-between gap-3">
        <Icon className="size-7 text-primary" aria-hidden="true" />
        <StatusBadge status={product.status} />
      </div>
      <h3 className="text-xl font-semibold tracking-tight">{product.name}</h3>
      <p className="mb-6 mt-3 text-sm leading-7 text-muted-foreground">
        {product.tagline}
      </p>
      <Link
        href={`/products/${product.slug}`}
        className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
      >
        Explore {product.name}
        <ArrowUpRight className="size-4 text-primary" />
      </Link>
    </article>
  );
}
export async function ProjectCard({ project }: { project: Project }) {
  const client = await findPublicClient(project.clientName);
  const statusLabels = {
    "client-project": "Client project",
    "in-progress": "In progress",
    "director-experience": "Director experience",
  };
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="bg-muted/50 p-6">
        {client ? (
          <a
            href={client.website}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit ${client.name} website (opens in a new tab)`}
            className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-white p-5 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <LogoOrName name={client.name} logo={client.logo} size="lg" />
          </a>
        ) : (
          <div className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-white p-5">
            <LogoOrName name={project.clientName} logo={null} size="lg" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold">{project.clientName}</p>
          <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium">
            {statusLabels[project.status]}
          </span>
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-primary">
          {project.category}
        </p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight">
          {project.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>
        <ul className="mt-5 list-disc space-y-2 pl-4 text-sm text-muted-foreground">
          {project.scope.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="mt-auto pt-6">
          <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            {project.attribution}
          </p>
          {project.website && (
            <a
              href={project.website}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"
            >
              Visit client website <ArrowUpRight className="size-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
// Logos appear only with the client's permission (set in /admin/clients); otherwise the name is shown.
export async function ClientLogo({ name }: { name: string }) {
  const client = await findPublicClient(name);
  return <LogoOrName name={name} logo={client?.logo ?? null} size="lg" />;
}
// Uploaded logos have no known size, so they fill a fixed box and keep their shape.
// `padded` logos (square, with wide margins) get a larger box that the card crops.
export function LogoOrName({
  name,
  logo,
  size,
}: {
  name: string;
  logo: Logo | null;
  size: "md" | "lg";
}) {
  if (!logo)
    return (
      <span className="text-center text-lg font-semibold text-slate-900">
        {name}
      </span>
    );
  const box = logo.padded
    ? size === "lg"
      ? "h-52 w-52"
      : "h-44 w-44"
    : size === "lg"
      ? "h-20 w-full"
      : "h-16 w-full";
  return (
    <span className={`relative block max-w-full shrink-0 ${box}`}>
      <Image
        src={logo.src}
        alt={logo.alt}
        fill
        sizes={logo.padded ? "208px" : "(max-width: 640px) 160px, 240px"}
        className="object-contain"
      />
    </span>
  );
}
export function CaseStudyCard({ study }: { study: CaseStudy }) {
  const href = `/case-studies/${study.slug}`;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
      {study.cover ? (
        <Image
          src={study.cover.src}
          alt={study.cover.alt}
          width={800}
          height={450}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="aspect-video w-full object-cover"
        />
      ) : (
        <div className="bg-muted/50 p-6">
          <div className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-white p-5">
            <ClientLogo name={study.client} />
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          {study.industry}
        </p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight">
          <Link href={href} className="hover:text-primary">
            {study.title}
          </Link>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {study.summary}
        </p>
        <Link
          href={href}
          className="mt-auto inline-flex min-h-11 items-center gap-2 pt-6 text-sm font-semibold text-primary"
        >
          Read case study<span className="sr-only">: {study.title}</span>
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}
