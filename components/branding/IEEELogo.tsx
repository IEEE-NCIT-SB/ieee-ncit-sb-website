/**
 * Official IEEE parent wordmark — use for IEEE.org attribution only.
 * Branch identity uses BranchLogo (circular IEEE NCIT mark).
 */
export default function IEEELogo({
  className = "h-5 w-auto",
  alt = "IEEE",
}: {
  className?: string;
  alt?: string;
  /** @deprecated Unused — kept for call-site compat */
  hideText?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo-ieee.svg"
      alt={alt}
      className={`select-none object-contain ${className}`}
      draggable={false}
    />
  );
}
