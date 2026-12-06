"use client";

import Link from "next/link";
import { resolveSite } from "@/lib/tenant/resolve";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const site = resolveSite();
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#ffffff",
          color: "#0f172a",
          fontFamily:
            "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          padding: "2rem 1rem",
        }}
      >
        <main
          style={{
            maxWidth: "34rem",
            width: "100%",
            borderTop: "1px solid #e2e8f0",
            borderBottom: "1px solid #e2e8f0",
            padding: "2.5rem 1.5rem",
            textAlign: "center",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "0.875rem",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#00629B",
            }}
          >
            {site.identity.name}
          </p>
          <h1
            style={{
              margin: "0.75rem 0 0",
              fontSize: "1.875rem",
              fontWeight: 700,
              color: "#002855",
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              margin: "0.75rem 0 0",
              fontSize: "1.0625rem",
              lineHeight: 1.6,
              color: "#475569",
            }}
          >
            An unexpected error interrupted this page. Please try again or return to the homepage.
          </p>
          <div
            style={{
              marginTop: "2rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem",
              justifyContent: "center",
            }}
          >
            <button
              type="button"
              onClick={() => reset()}
              style={{
                cursor: "pointer",
                border: "none",
                borderRadius: "0.5rem",
                backgroundColor: "#00629B",
                color: "#ffffff",
                padding: "0.75rem 1.25rem",
                fontSize: "1rem",
                fontWeight: 600,
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                borderRadius: "0.5rem",
                border: "1px solid #002855",
                backgroundColor: "#ffffff",
                color: "#002855",
                padding: "0.75rem 1.25rem",
                fontSize: "1rem",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Back to home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
