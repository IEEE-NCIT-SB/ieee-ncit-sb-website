"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";
import { LogIn, ShieldAlert } from "lucide-react";
import IEEELogo from "@/components/branding/IEEELogo";

function LoginContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  useEffect(() => {
    if (status === "authenticated") {
      router.push(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const handleSignIn = () => {
    signIn("google", { callbackUrl });
  };

  return (
    <div className="max-w-md w-full space-y-8 bg-white border border-slate-100 p-8 rounded-2xl shadow-sm text-center">
      
      {/* Branding header */}
      <div className="space-y-4">
        <div className="flex justify-center">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
            <IEEELogo className="h-12 w-auto text-ieee-blue" />
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl sm:text-2xl text-ieee-navy">
            IEEE NCIT portal sign-in
          </h2>
          <p className="text-xs text-slate-400">
            Access the executive officer control panel & settings
          </p>
        </div>
      </div>

      {/* Error notification if returned by nextauth */}
      {errorParam && (
        <div className="bg-red-50 border border-red-100 rounded-xl p-3.5 flex items-start space-x-2.5 text-left text-xs text-red-600 animate-fadeIn">
          <ShieldAlert className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Access Verification Failed</p>
            <p className="text-[10px] text-red-500 mt-0.5 leading-relaxed">
              {errorParam === "AccessDenied"
                ? "Your Google account email domain is not on the whitelist of allowed student branch domains."
                : "An unexpected authentication error occurred. Please try again."}
            </p>
          </div>
        </div>
      )}

      {/* Login actions container */}
      <div className="space-y-4">
        <button
          onClick={handleSignIn}
          className="w-full flex items-center justify-center space-x-2.5 px-4 py-3 bg-ieee-blue hover:bg-ieee-navy text-white text-xs font-semibold rounded-xl shadow-sm transition-all duration-300 cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          <span>Sign In with Google Account</span>
        </button>

        <p className="text-[10px] text-slate-400 leading-relaxed max-w-xs mx-auto">
          Authorized IEEE NCIT executive officers only. Non-member Google domains will be restricted.
        </p>
      </div>

    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8 pt-28">
      <Suspense fallback={
        <div className="max-w-md w-full space-y-4 bg-white border border-slate-100 p-8 rounded-2xl shadow-sm text-center">
          <div className="h-12 w-12 bg-slate-100 rounded-full mx-auto animate-pulse"></div>
          <div className="h-4 w-48 bg-slate-100 mx-auto animate-pulse rounded"></div>
          <div className="h-3 w-32 bg-slate-100 mx-auto animate-pulse rounded"></div>
        </div>
      }>
        <LoginContent />
      </Suspense>
    </div>
  );
}
