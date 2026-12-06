import { randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Generate a readable, high-entropy one-time password (`IEEE-XXXX-XXXX-XXXX`).
 * Used by admins when provisioning accounts or resetting forgotten passwords
 * without outbound email.
 */
export function generateTemporaryPassword(): string {
  const bytes = randomBytes(12);
  const chars = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]);
  return `IEEE-${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars.slice(8, 12).join("")}`;
}
