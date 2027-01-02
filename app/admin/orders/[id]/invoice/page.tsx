import type { Metadata } from "next";
import { AdminInvoicePage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin invoice | Golden World",
};

export default function OrderInvoicePage() {
  return (
    <AdminGate>
      <AdminInvoicePage />
    </AdminGate>
  );
}
