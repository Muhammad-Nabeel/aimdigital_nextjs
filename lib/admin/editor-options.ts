import "server-only";
import { authors } from "@/content/blog/schema";
import { services } from "@/content/services";
import { listClients } from "@/lib/clients";

// Plain options so the client editor does not bundle the full service content.
export const editorOptions = {
  services: services.map((service) => ({
    value: service.slug,
    label: service.title,
  })),
  authors: Object.entries(authors).map(([value, author]) => ({
    value,
    label: author.name,
  })),
};

// Listed clients (/admin/clients) show their logo on a case study when it's allowed.
export async function caseStudyOptions() {
  const clients = await listClients().catch((error: unknown) => {
    console.error("Loading clients failed", error);
    return [];
  });
  return {
    services: editorOptions.services,
    clients: clients.map((client) => client.name),
  };
}
