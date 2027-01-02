import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="wrap py-20 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-3">That Golden World page is not in this preview.</p>
      <Link href="/" className="btn mt-8 bg-lime text-ink">
        Back home
      </Link>
    </main>
  );
}
