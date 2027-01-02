import type { Metadata } from "next";
import { AdminDeliveryPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin delivery | Golden World",
};

export default function DeliveryPage() {
  return (
    <AdminGate>
      <AdminDeliveryPage />
    </AdminGate>
  );
}
