import "server-only";
import { authors } from "@/content/blog/schema";
import { services } from "@/content/services";
import { clients } from "@/content/testimonials";

// Plain options so the client editor does not bundle the full service content.
export const editorOptions = {
  services: services.map((service) => ({ value: service.slug, label: service.title })),
  authors: Object.entries(authors).map(([value, author]) => ({ value, label: author.name })),
};

// Listed clients can show their logo on a case study (when permission is confirmed).
export const caseStudyOptions = {
  services: editorOptions.services,
  clients: clients.map((client) => client.name),
};
