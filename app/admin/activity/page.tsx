import type { Metadata } from "next";
import { AdminActivityPage } from "@/components/admin-manage-pages";
import { AdminGate } from "@/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin activity | Golden World",
};

export default function ActivityPage() {
  return (
    <AdminGate>
      <AdminActivityPage />
    </AdminGate>
  );
}
