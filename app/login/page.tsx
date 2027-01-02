import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="wrap min-h-[70svh] py-10 lg:py-14">
          <p className="text-sm text-muted">Loading sign in…</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
