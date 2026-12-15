import { CaseStudyEditor } from "@/components/admin/case-study-editor";
import { caseStudyOptions } from "@/lib/admin/editor-options";

export default function NewCaseStudyPage() {
  return <CaseStudyEditor {...caseStudyOptions} />;
}
