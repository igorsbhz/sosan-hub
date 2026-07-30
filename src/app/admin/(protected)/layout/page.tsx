import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/ui";
import { getLayoutSettings } from "@/lib/layout-settings-store";
import { getBusinessLines } from "@/lib/business-lines-store";
import { LayoutSettingsForm } from "./LayoutSettingsForm";

export const metadata: Metadata = { title: "Layout | Backoffice Sosan" };
export const dynamic = "force-dynamic";

export default async function AdminLayoutPage() {
  const [settings, lines] = await Promise.all([getLayoutSettings(), getBusinessLines()]);
  const lineCount = lines.length;

  return (
    <div>
      <AdminPageHeader
        title="Layout"
        subtitle="Como os botões das linhas de negócio se organizam na tela."
      />
      <div className="mt-6 max-w-2xl">
        <LayoutSettingsForm gridLayout={settings.gridLayout} lineCount={lineCount} />
      </div>
    </div>
  );
}
