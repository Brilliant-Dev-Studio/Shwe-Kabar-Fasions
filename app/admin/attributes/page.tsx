import type { Metadata } from "next";
import { AdminAttributesPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin attributes | Golden World",
};

export default function AttributesPage() {
  return (
    <AdminGate>
      <AdminAttributesPage />
    </AdminGate>
  );
}
