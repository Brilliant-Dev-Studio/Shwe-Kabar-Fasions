import type { Metadata } from "next";
import { AdminItemsPage } from "@/components/admin-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin items | Golden World",
};

export default function ItemsPage() {
  return (
    <AdminGate>
      <AdminItemsPage />
    </AdminGate>
  );
}
