import type { Metadata } from "next";
import { AdminCustomersPage } from "@/components/admin-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin customers | Golden World",
};

export default function CustomersPage() {
  return (
    <AdminGate>
      <AdminCustomersPage />
    </AdminGate>
  );
}
