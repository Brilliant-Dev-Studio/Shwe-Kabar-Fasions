import type { Metadata } from "next";
import { AdminOrdersPage } from "@/components/admin-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin orders | Golden World",
};

export default function OrdersPage() {
  return (
    <AdminGate>
      <AdminOrdersPage />
    </AdminGate>
  );
}
