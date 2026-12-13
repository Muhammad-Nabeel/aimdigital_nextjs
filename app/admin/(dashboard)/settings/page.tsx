import { SettingsForm } from "@/components/admin/settings-form";
import { findSiteSettings } from "@/lib/site-settings";

export default async function SettingsPage() {
  const settings = await findSiteSettings().catch((error: unknown) => {
    console.error("Loading site settings failed", error);
    return null;
  });
  return (
    <section>
      <div>
        <p className="eyebrow">Site</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Settings for the whole site. Changes go live as soon as you save.
        </p>
      </div>
      <div className="mt-8">
        {settings ? (
          <SettingsForm initial={settings} />
        ) : (
          <p
            role="alert"
            className="rounded-3xl border border-red-500/30 bg-red-500/5 p-6 text-sm"
          >
            The settings couldn&apos;t be loaded. If the site was just updated,
            run <code>npm run db:deploy</code> to create the settings table and
            restart the site, then refresh the page.
          </p>
        )}
      </div>
    </section>
  );
}
