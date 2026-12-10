"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import BranchLogo from "@/components/branding/BranchLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resolveSite } from "@/lib/tenant/resolve";

export function LoginForm() {
  const site = resolveSite();
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const requestedCallbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const callbackUrl = requestedCallbackUrl.startsWith("/") && !requestedCallbackUrl.startsWith("//")
    ? requestedCallbackUrl
    : "/dashboard";
  const safeTarget =
    session?.user?.role === "member" && callbackUrl.startsWith("/dashboard")
      ? "/profile"
      : callbackUrl;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.id) {
      router.push(safeTarget);
    }
  }, [status, session?.user?.id, router, safeTarget]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const value = email.trim().toLowerCase();
    const nextEmailError = !value
      ? "Enter your email address."
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? "Enter a valid email address."
        : undefined;
    const nextPasswordError = !password ? "Enter your password." : undefined;
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) {
      document.getElementById(nextEmailError ? "email" : "password")?.focus();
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
    <div className="w-full max-w-md space-y-8 rounded-2xl border border-site-line bg-surface p-8 text-center shadow-sm">
      <div className="space-y-4">
        <div className="flex justify-center">
          <div className="rounded-2xl border border-site-line bg-body p-3 shadow-inner">
            <BranchLogo className="h-16 w-16" />
          </div>
        </div>
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ieee-navy sm:text-3xl">
            {site.identity.name} portal sign-in
          </h1>
          <p className="text-base text-site-muted">Sign in with your email and password</p>
        </div>
      </div>

      {(errorParam || formError) && (
        <div role="alert" aria-live="polite" className="flex items-start space-x-2.5 rounded-xl border border-status-danger-line bg-status-danger-tint p-3.5 text-left text-base text-status-danger-strong">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-status-danger" />
          <div>
            <p className="font-semibold">Sign-in issue</p>
            <p className="mt-0.5 text-xs leading-relaxed text-status-danger">
              {formError || "An unexpected authentication error occurred. Please try again."}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4 text-left">
        <Input
          type="email"
          name="email"
          label="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(undefined);
          }}
          placeholder="you@ncit.edu.np"
          required
          autoComplete="email"
          error={emailError}
        />
        <Input
          type="password"
          name="password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (passwordError) setPasswordError(undefined);
          }}
          placeholder="Enter your password"
          required
          autoComplete="current-password"
          error={passwordError}
        />
        <Button
          type="submit"
          variant="primary"
          className="w-full"
          loading={pending}
          loadingLabel="Signing in…"
          disabled={pending}
        >
          Sign in
        </Button>
      </form>

      <div className="border-t border-site-line pt-4 text-left space-y-2">
        <p className="text-sm leading-relaxed text-site-muted">
          <strong>Forgot your password?</strong> Automated reset emails are disabled. Ask a branch admin to issue a one-time temporary password from the dashboard, or reach out via{" "}
          <Link href="/contact" className="font-semibold text-site-brand hover:underline">
            the contact page
          </Link>
          .
        </p>
        <p className="text-sm leading-relaxed text-site-muted">
          This is the {site.identity.name} branch portal. It is separate from your IEEE membership account and {site.identity.college.name} single sign-on.
        </p>
        <p className="text-sm text-site-muted">
          If you need an account, contact{" "}
          <a
            href={`mailto:${site.identity.contact.email}`}
            className="font-semibold text-site-brand hover:underline"
          >
            {site.identity.contact.email}
          </a>
        </p>
        <Link href="/contact" className="inline-flex min-h-11 items-center font-semibold text-site-brand hover:underline">
          Ask the branch for portal access
        </Link>
      </div>
    </div>
  );
}
