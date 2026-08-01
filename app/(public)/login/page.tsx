import { Suspense } from "react";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

  return (
    <div className="flex min-h-screen items-center justify-center bg-body px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-stone-200 bg-surface p-8 text-center shadow-sm">
            <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-muted" />
            <div className="mx-auto h-4 w-48 animate-pulse rounded bg-muted" />
            <div className="mx-auto h-3 w-32 animate-pulse rounded bg-muted" />
          </div>
        }
      >
        <LoginForm googleEnabled={googleEnabled} />
      </Suspense>
    </div>
  );
}
