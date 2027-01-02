import { AdminShell } from "@/components/admin-shell";
import { AdminStoreProvider } from "@/lib/admin-store";

export const instant = false;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminStoreProvider>
      <AdminShell>{children}</AdminShell>
    </AdminStoreProvider>
  );
}
