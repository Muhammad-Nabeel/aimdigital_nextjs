import { MediaLibrary } from "@/components/admin/media-library";
import { listMediaItems } from "@/lib/admin/media";
import { isStorageConfigured } from "@/lib/media-storage";

export default async function MediaPage() {
  const items = isStorageConfigured()
    ? await listMediaItems().catch((error: unknown) => {
        console.error("Listing media failed", error);
        return null;
      })
    : undefined;
  return (
    <section>
      <div>
        <p className="eyebrow">Library</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Media</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Images stored in Cloudflare R2. Use them as covers for articles and
          case studies. Images that are in use can&apos;t be deleted.
        </p>
      </div>
      <div className="mt-8">
        {items === undefined ? (
          <p className="rounded-3xl border border-border bg-card p-6 text-sm">
            Media storage isn&apos;t set up yet. Add the{" "}
            <code>CLOUDFLARE_R2_*</code> settings, then restart the site.
          </p>
        ) : items === null ? (
          <p
            role="alert"
            className="rounded-3xl border border-red-500/30 bg-red-500/5 p-6 text-sm"
          >
            The media library couldn&apos;t be loaded. Check the R2 settings and
            the database connection, then refresh the page. If the site was just
            updated, restart it first.
          </p>
        ) : (
          <MediaLibrary items={items} />
        )}
      </div>
    </section>
  );
}
