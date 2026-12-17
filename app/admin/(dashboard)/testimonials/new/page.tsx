import { TestimonialEditor } from "@/components/admin/testimonial-editor";
import { listClients } from "@/lib/clients";

export default async function NewTestimonialPage() {
  const clients = await listClients();
  return <TestimonialEditor clients={clients} />;
}
