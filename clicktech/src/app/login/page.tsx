import React, { Suspense } from "react";
import { LoginPortalClient } from "@/components/auth/LoginPortalClient";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          className="w-full min-h-[calc(100vh-4.5rem)] flex items-center justify-center px-4"
          style={{ backgroundColor: "#EAF2FF" }}
        >
          <div className="w-full max-w-6xl h-[540px] rounded-[32px] border border-white/80 bg-white/60 animate-pulse" />
        </div>
      }
    >
      <LoginPortalClient />
    </Suspense>
  );
}
