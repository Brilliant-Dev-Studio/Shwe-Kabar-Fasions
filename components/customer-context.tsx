"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Customer = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  avatar: string | null;
  hasPassword: boolean;
  googleLinked: boolean;
};

type CustomerContextValue = {
  customer: Customer | null;
  ready: boolean;
  googleReady: boolean;
  refresh: () => Promise<Customer | null>;
  logout: () => Promise<void>;
};

const CustomerContext = createContext<CustomerContextValue | null>(null);

export function CustomerProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [ready, setReady] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/auth/me", { cache: "no-store" });
    const body = (await response.json()) as { customer?: Customer | null; googleReady?: boolean };
    setCustomer(body.customer ?? null);
    setGoogleReady(Boolean(body.googleReady));
    setReady(true);
    return body.customer ?? null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json()) as { customer?: Customer | null; googleReady?: boolean };
        if (cancelled) return;
        setCustomer(body.customer ?? null);
        setGoogleReady(Boolean(body.googleReady));
        setReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        setCustomer(null);
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCustomer(null);
  }, []);

  const value = useMemo(
    () => ({ customer, ready, googleReady, refresh, logout }),
    [customer, ready, googleReady, refresh, logout],
  );

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}

export function useCustomer() {
  const value = useContext(CustomerContext);
  if (!value) throw new Error("useCustomer must be used within CustomerProvider");
  return value;
}
