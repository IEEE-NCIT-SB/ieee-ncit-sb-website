"use client";

import Link from "next/link";
import { SessionProvider } from "next-auth/react";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { stoneTheme } from "@astryxdesign/theme-stone/built";
import { AnalyticsProvider } from "@/lib/analytics";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {/* Force light — stone surfaces stay warm/light; IEEE accents via ieee-theme.css */}
      <Theme theme={stoneTheme} mode="light">
        <LinkProvider component={Link}>
          <AnalyticsProvider>{children}</AnalyticsProvider>
        </LinkProvider>
      </Theme>
    </SessionProvider>
  );
}
