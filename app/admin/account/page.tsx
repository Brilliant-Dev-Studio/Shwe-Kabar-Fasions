import type { Metadata } from "next";
import { AdminAccountPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin account | Golden World",
};

export default function AccountPage() {
  return (
    <AdminGate>
      <AdminAccountPage />
    </AdminGate>
  );
}
