import type { Metadata } from "next";
import { AdminShell } from "@/components/admin-shell";
import { AdminStoreProvider } from "@/lib/admin-store";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminStoreProvider>
      <AdminShell>{children}</AdminShell>
    </AdminStoreProvider>
  );
}
