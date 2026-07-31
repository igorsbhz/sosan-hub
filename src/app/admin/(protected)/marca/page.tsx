import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/ui";
import { getGroupSettings } from "@/lib/group-settings-store";
import { GroupLogoForm } from "./GroupLogoForm";

export const metadata: Metadata = { title: "Marca | Backoffice Sosan" };
export const dynamic = "force-dynamic";

export default async function AdminBrandingPage() {
  const settings = await getGroupSettings();

  return (
    <div>
      <AdminPageHeader
        title="Marca"
        subtitle="Logo do grupo, exibida centralizada na barra superior da landing page e usada como favicon do site."
      />
      <div className="mt-6 max-w-xl">
        <GroupLogoForm logoUrl={settings.logoUrl} />
      </div>
    </div>
  );
}
