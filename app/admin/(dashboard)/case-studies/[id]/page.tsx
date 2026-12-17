import { notFound } from "next/navigation";
import { findCaseStudyById } from "@/lib/case-studies";
import { CaseStudyEditor } from "@/components/admin/case-study-editor";
import { caseStudyOptions } from "@/lib/admin/editor-options";

export default async function EditCaseStudyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const study = await findCaseStudyById((await params).id);
  if (!study) notFound();
  return (
    <CaseStudyEditor
      key={study.id}
      study={study}
      {...await caseStudyOptions()}
    />
  );
}
