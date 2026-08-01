"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { LogIn, Mail, ShieldAlert, CheckCircle2 } from "lucide-react";
import BranchLogo from "@/components/branding/BranchLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clubConfig } from "@/config/club.config";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const verifyParam = searchParams.get("verify");
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(verifyParam === "1");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") {
      router.push(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const value = email.trim().toLowerCase();
    if (!value || !value.includes("@")) {
      setFormError("Enter a valid email address.");
      return;
    }

    const domains = clubConfig.auth.allowedDomains as readonly string[];
    if (domains.length > 0) {
      const domain = value.split("@")[1];
      if (!domain || !domains.includes(domain)) {
        setFormError(`Use an @${domains.join(" or @")} email address.`);
        return;
      }
    }

    setPending(true);
    try {
      const result = await signIn("resend", {
        email: value,
        callbackUrl,
        redirect: false,
      });
      if (result?.error) {
        setFormError(
          result.error === "AccessDenied"
            ? "That email domain is not allowed for this portal."
            : "Could not send the sign-in link. Try again.",
        );
        return;
      }
      setSent(true);
    } catch {
      setFormError("Could not send the sign-in link. Try again.");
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
          <h2 className="font-display text-xl font-bold text-ieee-navy sm:text-2xl">
            IEEE NCIT portal sign-in
          </h2>
          <p className="text-xs text-secondary">We&apos;ll email you a one-time magic link</p>
        </div>
      </div>

      {(errorParam || formError) && (
        <div className="flex items-start space-x-2.5 rounded-xl border border-red-100 bg-red-50 p-3.5 text-left text-xs text-red-600">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
          <div>
            <p className="font-semibold">Sign-in issue</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-red-500">
              {formError ||
                (errorParam === "AccessDenied"
                  ? `Your email domain is not allowed. Use @${clubConfig.auth.allowedDomains.join(" / @")}.`
                  : "An unexpected authentication error occurred. Please try again.")}
            </p>
          </div>
        </div>
      )}

      {sent ? (
        <div className="space-y-4 rounded-xl border border-brand-100 bg-brand-50 p-5 text-left">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-ieee-blue" />
            <div>
              <p className="font-display text-sm font-bold text-ieee-navy">Check your inbox</p>
              <p className="mt-1 text-xs leading-relaxed text-secondary">
                If that address can sign in, a magic link is on its way
                {email ? (
                  <>
                    {" "}
                    to <strong className="text-ieee-navy">{email}</strong>
                  </>
                ) : null}
                . Click it to finish signing in.
              </p>
              <p className="mt-3 text-[10px] text-secondary">
                Without Resend configured, the link is printed in the server logs.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="text-xs font-semibold text-ieee-blue hover:underline"
            onClick={() => {
              setSent(false);
              setFormError(null);
            }}
          >
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={handleEmailSignIn} className="space-y-4 text-left">
          <Input
            type="email"
            name="email"
            label="College email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={`you@${clubConfig.auth.allowedDomains[0] || "ncit.edu.np"}`}
            required
            autoComplete="email"
          />
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            loading={pending}
            disabled={pending}
          >
            {pending ? "Sending link…" : "Email me a sign-in link"}
          </Button>
        </form>
      )}

      {googleEnabled && (
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-wider text-stone-400">
            <span className="h-px flex-1 bg-stone-200" />
            or
            <span className="h-px flex-1 bg-stone-200" />
          </div>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl })}
            className="flex w-full cursor-pointer items-center justify-center space-x-2.5 rounded-xl border border-stone-200 bg-body px-4 py-3 text-xs font-semibold text-ieee-navy transition-colors hover:bg-muted"
          >
            <LogIn className="h-4 w-4" />
            <span>Continue with Google</span>
          </button>
        </div>
      )}

      <p className="mx-auto max-w-xs text-[10px] leading-relaxed text-secondary">
        <Mail className="mr-1 inline h-3 w-3" />
        Allowed domains:{" "}
        {(clubConfig.auth.allowedDomains as readonly string[]).join(", ") || "any"}
      </p>
    </div>
  );
}
