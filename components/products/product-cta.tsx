import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { demoUrl } from "@/config/site";
import { DemoLinkForm } from "@/components/products/demo-link-form";

export const seeItLiveId = "see-it-live";

// Products are sold by showing them working, never "Request a quote" (roadmap §15.1).
// Live products: the visitor leaves an email and our team sends the demo link.
// The chatbot isn't built, so it collects early-access interest instead.
export function ProductCTA({
  title = "See it live.",
  product,
  earlyAccess = false,
}: {
  title?: string;
  product?: "travel-crm" | "travel-websites";
  earlyAccess?: boolean;
}) {
  return (
    <aside
      id={earlyAccess ? undefined : seeItLiveId}
      className="mt-14 scroll-mt-28 rounded-3xl bg-action px-7 py-10 text-white"
    >
      <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>
      <p className="mb-6 mt-4 max-w-2xl leading-relaxed text-white/90">
        {earlyAccess
          ? "Tell us which enquiries you’d want automated. Early-access agencies help decide what we build first, and we’ll keep you updated as it takes shape."
          : "Leave your email and we’ll send you a direct link to our demo, so you can try it yourself."}
      </p>
      {earlyAccess ? (
        <Button asChild className="bg-white text-blue-700 hover:bg-blue-50">
          <a href={demoUrl}>
            Join early access <ArrowUpRight className="size-4" />
          </a>
        </Button>
      ) : (
        <DemoLinkForm product={product} inverse />
      )}
    </aside>
  );
}
