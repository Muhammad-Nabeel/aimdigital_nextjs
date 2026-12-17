import Image from "next/image";
import Link from "next/link";
import { projects } from "@/content/projects";
import { listClients } from "@/lib/clients";
import { ReorderButtons } from "@/components/admin/reorder-buttons";
import { buttonVariants } from "@/components/ui/button";

export default async function ClientsAdminPage() {
  const clients = await listClients().catch((error: unknown) => {
    console.error("Loading clients failed", error);
    return null;
  });
  // Projects are written in content/projects.ts and find their client by name.
  const missing = clients
    ? [...new Set(projects.map((project) => project.clientName))].filter(
        (name) => !clients.some((client) => client.name === name),
      )
    : [];
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Content studio</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Clients
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Shown under &ldquo;Businesses we&apos;ve worked with&rdquo; on the
            homepage, in this order. Project cards and case studies use the logo
            and website of the client with the same name.
          </p>
        </div>
        <Link href="/admin/clients/new" className={buttonVariants()}>
          New client
        </Link>
      </div>
      {missing.length > 0 && (
        <p
          role="alert"
          className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm"
        >
          Projects on the site mention{" "}
          {missing.map((name) => `“${name}”`).join(", ")}, but no client has
          that name, so those cards show the name without a logo. Add the
          client, or rename an existing one to match.
        </p>
      )}
      {!clients ? (
        <p
          role="alert"
          className="mt-8 rounded-3xl border border-red-500/30 bg-red-500/5 p-6 text-sm"
        >
          The clients couldn&apos;t be loaded. If the site was just updated, run{" "}
          <code>npm run db:deploy</code> to create the clients table and restart
          the site, then refresh the page.
        </p>
      ) : clients.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-card p-10 text-center">
          <p className="font-medium">No clients yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Add a client with their logo and website.
          </p>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
          {clients.map((client, index) => (
            <li
              key={client.id}
              className="flex flex-wrap items-center gap-4 px-6 py-4"
            >
              <span className="relative block h-12 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-white">
                <Image
                  src={client.logo}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-contain p-1.5"
                />
              </span>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/clients/${client.id}`}
                  className="font-medium hover:text-primary"
                >
                  {client.name}
                </Link>
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {client.website.replace(/^https?:\/\//, "")}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${client.showLogo ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}
              >
                {client.showLogo ? "Logo shown" : "Name only"}
              </span>
              <ReorderButtons
                kind="client"
                id={client.id}
                label={client.name}
                first={index === 0}
                last={index === clients.length - 1}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
