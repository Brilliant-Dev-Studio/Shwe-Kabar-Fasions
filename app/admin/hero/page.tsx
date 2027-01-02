import type { Metadata } from "next";
import { AdminHeroPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin hero slides | Golden World",
};

export default function HeroPage() {
  return (
    <AdminGate>
      <AdminHeroPage />
    </AdminGate>
  );
}
