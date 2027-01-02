import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin-login";

export const metadata: Metadata = {
  title: "Admin login | Golden World",
  description: "Local preview login for the Golden World admin dashboard.",
};

export default function AdminLoginPage() {
  return <AdminLogin />;
}
