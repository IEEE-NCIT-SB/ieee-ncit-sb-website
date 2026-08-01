import { cn } from "@/lib/utils";

type BranchLogoProps = {
  className?: string;
  /** Accessible label override */
  title?: string;
};

/**
 * Primary IEEE NCIT Student Branch circular mark (transparent outside the circle).
 */
export default function BranchLogo({
  className = "h-10 w-10",
  title = "IEEE NCIT Student Branch",
}: BranchLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo-ieee-ncit.svg"
      alt={title}
      className={cn("aspect-square select-none object-contain", className)}
      draggable={false}
    />
  );
}
