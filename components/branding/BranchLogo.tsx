import { cn } from "@/lib/utils";
import { resolveSite } from "@/lib/tenant/resolve";

type BranchLogoProps = {
  className?: string;
  /** Accessible label override */
  title?: string;
};

/**
 * Primary branch circular mark configured in `site/site.json` (`branding.logo`)
 * or `NEXT_PUBLIC_BRAND_LOGO`.
 */
export default function BranchLogo({
  className = "h-10 w-10",
  title,
}: BranchLogoProps) {
  const site = resolveSite();
  const label = title ?? site.identity.name;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={site.branding.logo}
      alt={label}
      className={cn("aspect-square select-none object-contain", className)}
      draggable={false}
    />
  );
}
