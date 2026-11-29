import React, { Suspense } from "react";
import { LoginPortalClient } from "@/components/auth/LoginPortalClient";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          className="w-full min-h-screen flex items-center justify-center px-4"
          style={{ backgroundColor: "#07162B" }}
        >
          <div className="w-full max-w-[440px] h-[460px] rounded-[26px] border border-cyan-400/35 bg-[#061B38]/70 animate-pulse" />
        </div>
      }
    >
      <LoginPortalClient />
    </Suspense>
  );
}
