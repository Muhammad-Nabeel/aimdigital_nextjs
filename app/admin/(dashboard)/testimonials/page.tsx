import Link from "next/link";
import { listClients, listTestimonials } from "@/lib/clients";
import { ReorderButtons } from "@/components/admin/reorder-buttons";
import { buttonVariants } from "@/components/ui/button";

export default async function TestimonialsAdminPage() {
  const loaded = await Promise.all([listTestimonials(), listClients()]).catch(
    (error: unknown) => {
      console.error("Loading testimonials failed", error);
      return null;
    },
  );
  const [testimonials, clients] = loaded ?? [[], []];
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Content studio</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Testimonials
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Published testimonials show under the client logos on the homepage,
            in this order. Only publish words the client gave you permission to
            use.
          </p>
        </div>
        <Link href="/admin/testimonials/new" className={buttonVariants()}>
          New testimonial
        </Link>
      </div>
      {!loaded ? (
        <p
          role="alert"
          className="mt-8 rounded-3xl border border-red-500/30 bg-red-500/5 p-6 text-sm"
        >
          The testimonials couldn&apos;t be loaded. If the site was just
          updated, run <code>npm run db:deploy</code> to create the table and
          restart the site, then refresh the page.
        </p>
      ) : testimonials.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-card p-10 text-center">
          <p className="font-medium">No testimonials yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Add one; it stays hidden until you publish it.
          </p>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
          {testimonials.map((testimonial, index) => {
            const client = clients.find(
              (entry) => entry.id === testimonial.clientId,
            );
            return (
              <li
                key={testimonial.id}
                className="flex flex-wrap items-center gap-4 px-6 py-4"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/testimonials/${testimonial.id}`}
                    className="font-medium hover:text-primary"
                  >
                    {testimonial.title}
                  </Link>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {[testimonial.name, testimonial.role, testimonial.company]
                      .filter(Boolean)
                      .join(", ")}
                    {client ? ` · ${client.name} logo` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${testimonial.published ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}
                >
                  {testimonial.published ? "Published" : "Hidden"}
                </span>
                <ReorderButtons
                  kind="testimonial"
                  id={testimonial.id}
                  label={testimonial.title}
                  first={index === 0}
                  last={index === testimonials.length - 1}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
