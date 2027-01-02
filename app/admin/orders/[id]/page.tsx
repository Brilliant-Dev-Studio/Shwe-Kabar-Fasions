import type { Metadata } from "next";
import { AdminOrderDetailPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin order | Golden World",
};

export default function OrderDetailPage() {
  return (
    <AdminGate>
      <AdminOrderDetailPage />
    </AdminGate>
  );
}
