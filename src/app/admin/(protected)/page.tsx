import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/ui";
import { getBusinessLines } from "@/lib/business-lines-store";
import { BusinessLinesEditor } from "./BusinessLinesEditor";

export const metadata: Metadata = { title: "Linhas de negócio | Backoffice Sosan" };
export const dynamic = "force-dynamic";

export default async function AdminBusinessLinesPage() {
  const lines = await getBusinessLines();

  return (
    <div>
      <AdminPageHeader
        title="Linhas de negócio"
        subtitle="Botões exibidos na landing page do grupo. A ordem e a quantidade aqui definem como a tela é dividida."
      />
      <div className="mt-6 max-w-3xl">
        <BusinessLinesEditor initialLines={lines} />
      </div>
    </div>
  );
}
