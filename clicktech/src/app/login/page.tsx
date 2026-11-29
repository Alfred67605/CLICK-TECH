import React, { Suspense } from "react";
import { LoginPortalClient } from "@/components/auth/LoginPortalClient";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          className="w-full min-h-[calc(100vh-4.5rem)] flex items-center justify-center px-4"
          style={{ backgroundColor: "#003996" }}
        >
          <div className="w-full max-w-[440px] h-[460px] rounded-[28px] border border-white/25 bg-white/10 animate-pulse" />
        </div>
      }
    >
      <LoginPortalClient />
    </Suspense>
  );
}
