import type { Metadata } from "next";
import { AdminGate } from "@/components/admin-shell";
import { AdminSubcategoriesPage } from "@/components/admin-subcategories-page";

export const metadata: Metadata = {
  title: "Admin subcategories | Golden World",
};

export default function SubcategoriesPage() {
  return (
    <AdminGate>
      <AdminSubcategoriesPage />
    </AdminGate>
  );
}
