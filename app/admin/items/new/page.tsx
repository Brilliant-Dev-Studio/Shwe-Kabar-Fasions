import type { Metadata } from "next";
import { AdminProductFormPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Create Product | Golden World",
};

export default function NewItemPage() {
  return (
    <AdminGate>
      <AdminProductFormPage mode="create" />
    </AdminGate>
  );
}
