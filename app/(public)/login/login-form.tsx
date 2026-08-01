"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Mail, ShieldAlert, CheckCircle2 } from "lucide-react";
import BranchLogo from "@/components/branding/BranchLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { clubConfig } from "@/config/club.config";

function validateCollegeEmail(value: string): string | null {
  if (!value || !value.includes("@")) {
    return "Enter a valid email address.";
  }
  const domains = clubConfig.auth.allowedDomains as readonly string[];
  if (!domains.length) return null;
  const domain = value.split("@")[1];
  if (!domain || !domains.includes(domain)) {
    return `Use an @${domains.join(" or @")} email address.`;
  }
  return null;
}

export function LoginForm() {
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
    const validationError = validateCollegeEmail(value);
    if (validationError) {
      setFormError(validationError);
      return;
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

  const domains = clubConfig.auth.allowedDomains as readonly string[];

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
          <p className="text-sm text-secondary">We&apos;ll email you a one-time magic link</p>
        </div>
      </div>

      {(errorParam || formError) && (
        <div className="flex items-start space-x-2.5 rounded-xl border border-red-100 bg-red-50 p-3.5 text-left text-sm text-red-600">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
          <div>
            <p className="font-semibold">Sign-in issue</p>
            <p className="mt-0.5 text-xs leading-relaxed text-red-500">
              {formError ||
                (errorParam === "AccessDenied"
                  ? `Your email domain is not allowed. Use @${domains.join(" / @")}.`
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
              <p className="mt-1 text-sm leading-relaxed text-secondary">
                If that address can sign in, a magic link is on its way
                {email ? (
                  <>
                    {" "}
                    to <strong className="text-ieee-navy">{email}</strong>
                  </>
                ) : null}
                . Click it to finish signing in.
              </p>
              <p className="mt-3 text-xs text-secondary">
                Without Resend configured, the link is printed in the server logs.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="text-sm font-semibold text-ieee-blue hover:underline"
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
            placeholder={`you@${domains[0] || "ncit.edu.np"}`}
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

      <p className="mx-auto max-w-xs text-xs leading-relaxed text-secondary">
        <Mail className="mr-1 inline h-3.5 w-3.5" />
        Allowed domains: {domains.join(", ") || "any"}
      </p>
    </div>
  );
}
