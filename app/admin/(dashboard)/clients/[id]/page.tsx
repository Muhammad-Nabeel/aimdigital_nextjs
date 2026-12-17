import { notFound } from "next/navigation";
import { ClientEditor } from "@/components/admin/client-editor";
import { projects } from "@/content/projects";
import { clientLogoLibrary } from "@/lib/admin/covers";
import { listCaseStudies } from "@/lib/case-studies";
import { findClientById } from "@/lib/clients";

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const client = await findClientById((await params).id);
  if (!client) notFound();
  const studies = await listCaseStudies(true);
  const usedBy = [
    ...projects
      .filter((project) => project.clientName === client.name)
      .map((project) => `the “${project.title}” project`),
    ...studies
      .filter((study) => study.client === client.name)
      .map((study) => `the “${study.title}” case study`),
  ];
  return (
    <ClientEditor
      key={client.id}
      client={client}
      library={clientLogoLibrary}
      usedBy={usedBy}
    />
  );
}
