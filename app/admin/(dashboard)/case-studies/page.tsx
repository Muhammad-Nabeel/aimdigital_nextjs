import Link from "next/link";
import { listCaseStudies } from "@/lib/case-studies";
import { buttonVariants } from "@/components/ui/button";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export default async function CaseStudiesAdminPage() {
  const studies = await listCaseStudies(true);
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Content studio</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Case studies
          </h1>
        </div>
        <Link href="/admin/case-studies/new" className={buttonVariants()}>
          New case study
        </Link>
      </div>
      {studies.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-card p-10 text-center">
          <p className="font-medium">No case studies yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Write your first case study; it stays a draft until you publish it.
          </p>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card">
          {studies.map((study) => (
            <li
              key={study.id}
              className="flex flex-wrap items-center justify-between gap-3 px-6 py-5"
            >
              <div className="min-w-0">
                <Link
                  href={`/admin/case-studies/${study.id}`}
                  className="font-medium hover:text-primary"
                >
                  {study.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  /case-studies/{study.slug} · {study.client} · edited{" "}
                  {dateFormat.format(new Date(study.modifiedAt))}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${study.draft ? "bg-muted text-muted-foreground" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"}`}
              >
                {study.draft ? "Draft" : "Published"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
