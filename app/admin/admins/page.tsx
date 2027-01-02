import type { Metadata } from "next";
import { AdminAdminsPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin users | Golden World",
};

export default function AdminsPage() {
  return (
    <AdminGate>
      <AdminAdminsPage />
    </AdminGate>
  );
}
