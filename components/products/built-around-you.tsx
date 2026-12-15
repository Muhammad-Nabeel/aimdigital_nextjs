// How customisation works (roadmap §5.1 item 4): the main differentiator.
const steps = [
  {
    title: "Discovery",
    description:
      "We learn how your agency works today: your services, branches, staff and the problems you want to fix.",
  },
  {
    title: "Configuration",
    description:
      "We set up your company account, users and branches, import your data and build any changes we agreed.",
  },
  {
    title: "Training",
    description:
      "We show your team how to use it, around the way you already work.",
  },
  {
    title: "Support",
    description:
      "We host and maintain the software, and stay on hand as your agency grows.",
  },
];

export function BuiltAroundYou({
  title = "Built around you",
}: {
  title?: string;
}) {
  return (
    <section className="mt-16">
      <h2 className="text-3xl font-semibold">{title}</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
        Off-the-shelf software makes your team change how they work. We do it
        the other way round. Custom work is scoped in a discovery call and
        quoted separately from your plan.
      </p>
      <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="border-t border-border pt-5">
            <p className="eyebrow">0{index + 1}</p>
            <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
