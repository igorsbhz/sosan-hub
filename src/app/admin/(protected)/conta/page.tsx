import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/ui";
import { getAdminAccount } from "@/lib/admin-account-store";
import { ChangePasswordForm } from "./ChangePasswordForm";

export const metadata: Metadata = { title: "Conta | Backoffice Sosan" };
export const dynamic = "force-dynamic";

export default async function AdminAccountPage() {
  const account = await getAdminAccount();

  return (
    <div>
      <AdminPageHeader title="Conta" subtitle="Acesso ao backoffice do grupo." />
      <div className="mt-6 max-w-md">
        <ChangePasswordForm email={account.email} />
      </div>
    </div>
  );
}
