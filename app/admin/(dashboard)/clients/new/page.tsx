import { ClientEditor } from "@/components/admin/client-editor";
import { clientLogoLibrary } from "@/lib/admin/covers";

export default function NewClientPage() {
  return <ClientEditor library={clientLogoLibrary} />;
}
