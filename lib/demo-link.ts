import { z } from "zod";
import { site } from "@/config/site";

// "See it live": a visitor leaves their email and our team replies with a link
// to the demo CRM or website. The site never emails the visitor itself.
export const demoLinkEmail = site.email;
export const demoChoices = {
  "travel-crm": "Travel CRM",
  "travel-websites": "Travel Website",
  both: "Travel CRM and Travel Website",
} as const;
export type DemoChoice = keyof typeof demoChoices;

export const demoLinkSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email()),
  product: z.enum(Object.keys(demoChoices) as [DemoChoice, ...DemoChoice[]]),
  website: z.string().max(200), // honeypot: people leave it blank
  requestId: z.uuid(),
});
export type DemoLinkRequest = z.infer<typeof demoLinkSchema>;

export function demoLinkMessage(request: DemoLinkRequest) {
  return [
    "New demo link request from the AIM Digital website",
    "",
    `Email: ${request.email}`,
    `Demo: ${demoChoices[request.product]}`,
    "",
    "Reply to this email with the demo link (and any demo login).",
  ].join("\n");
}
