import { demoUrl } from "@/config/site";
import { planPriceLabel, type Plan } from "@/content/pricing";

// Prices stay "Price on request" until the owner supplies them (roadmap §6, Q5).
export function PlanSummary({
  plans,
  earlyAccess = false,
}: {
  plans: Plan[];
  earlyAccess?: boolean;
}) {
  return (
    <section className="mt-16 rounded-2xl border border-border p-7">
      <h2 className="text-2xl font-semibold">How is it priced?</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
        {earlyAccess
          ? "It isn’t available yet. We’ll share early-access terms with the agencies who join."
          : "A setup fee and a monthly plan, with no hourly billing. Customisation is quoted after discovery."}
      </p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <li
            key={plan.id}
            className="flex flex-col rounded-xl bg-muted p-5 text-sm"
          >
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              {plan.name}
              {plan.recommended && (
                <span className="rounded-full bg-action px-2.5 py-0.5 text-xs text-white">
                  Recommended
                </span>
              )}
            </p>
            <p className="mt-2 font-semibold text-primary">
              {planPriceLabel(plan)}
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-4 text-muted-foreground">
              {plan.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <a
        href={demoUrl}
        className="mt-6 inline-block font-semibold text-primary underline"
      >
        {earlyAccess ? "Join early access" : "Ask us for prices"}
      </a>
    </section>
  );
}
