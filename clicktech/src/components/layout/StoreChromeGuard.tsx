"use client";

import React from "react";
import { usePathname } from "next/navigation";

const AUTH_ROUTES = ["/login", "/registro", "/recuperar"];

export function StoreChromeGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const isAuthPage = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isAuthPage) {
    return null;
  }

  return <>{children}</>;
}
