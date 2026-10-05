"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import BranchLogo from "@/components/branding/BranchLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") {
      router.push(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const value = email.trim().toLowerCase();
    if (!value || !password) {
      setFormError("Enter your email and password.");
      return;
    }

    setPending(true);
    try {
      const result = await signIn("credentials", {
        email: value,
        password,
        callbackUrl,
        redirect: false,
      });
      if (result?.error) {
        setFormError("Invalid email or password.");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setFormError("Could not sign in. Try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-8 rounded-2xl border border-stone-200 bg-surface p-8 text-center shadow-sm">
      <div className="space-y-4">
        <div className="flex justify-center">
          <div className="rounded-2xl border border-stone-100 bg-body p-3 shadow-inner">
            <BranchLogo className="h-16 w-16" />
          </div>
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ieee-navy sm:text-3xl">
            IEEE NCIT portal sign-in
          </h1>
          <p className="text-base text-slate-600">Sign in with your email and password</p>
        </div>
      </div>

      {(errorParam || formError) && (
        <div className="flex items-start space-x-2.5 rounded-xl border border-red-100 bg-red-50 p-3.5 text-left text-sm text-red-600">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
          <div>
            <p className="font-semibold">Sign-in issue</p>
            <p className="mt-0.5 text-xs leading-relaxed text-red-500">
              {formError || "An unexpected authentication error occurred. Please try again."}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <Input
          type="email"
          name="email"
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@ncit.edu.np"
          required
          autoComplete="email"
        />
        <Input
          type="password"
          name="password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          autoComplete="current-password"
        />
        <Button
          type="submit"
          variant="primary"
          className="w-full"
          loading={pending}
          disabled={pending}
        >
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
