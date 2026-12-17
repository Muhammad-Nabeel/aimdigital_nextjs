import { CaseStudyEditor } from "@/components/admin/case-study-editor";
import { caseStudyOptions } from "@/lib/admin/editor-options";

export default async function NewCaseStudyPage() {
  return <CaseStudyEditor {...await caseStudyOptions()} />;
}
