import type { Metadata } from "next";
import { AdminGate } from "@/components/admin-shell";
import { AdminDashboardPage } from "@/components/admin-pages";

export const metadata: Metadata = {
  title: "Admin dashboard | Golden World",
  description: "Local Golden World admin dashboard for catalog items and preview sales.",
};

export default function AdminPage() {
  return (
    <AdminGate>
      <AdminDashboardPage />
    </AdminGate>
  );
}
