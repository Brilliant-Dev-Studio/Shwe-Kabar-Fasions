import type { Metadata } from "next";
import { AdminProductFormPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Edit Product | Golden World",
};

export default function EditItemPage() {
  return (
    <AdminGate>
      <AdminProductFormPage mode="edit" />
    </AdminGate>
  );
}
