/**
 * IEEE master brand diamond (kite) — symbol only, no wordmark.
 * Prefer for large watermarks; use IEEELogo for official wordmark attribution.
 */
export default function IEEEDiamond({
  className = "h-16 w-16",
  alt = "IEEE",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo-ieee-diamond.svg"
      alt={alt}
      className={`select-none object-contain ${className}`}
      draggable={false}
    />
  );
}
