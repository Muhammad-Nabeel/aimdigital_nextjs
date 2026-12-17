import { notFound } from "next/navigation";
import { TestimonialEditor } from "@/components/admin/testimonial-editor";
import { findTestimonialById, listClients } from "@/lib/clients";

export default async function EditTestimonialPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [testimonial, clients] = await Promise.all([
    findTestimonialById((await params).id),
    listClients(),
  ]);
  if (!testimonial) notFound();
  return (
    <TestimonialEditor
      key={testimonial.id}
      testimonial={testimonial}
      clients={clients}
    />
  );
}
