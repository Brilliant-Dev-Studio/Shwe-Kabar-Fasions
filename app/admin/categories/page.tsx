import type { Metadata } from "next";
import { AdminCategoriesPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin categories | Golden World",
};

export default function CategoriesPage() {
  return (
    <AdminGate>
      <AdminCategoriesPage />
    </AdminGate>
  );
}
