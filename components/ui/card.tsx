import { Card as AstryxCard } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Padding = "none" | "sm" | "md" | "lg";

const paddingMap: Record<Padding, 0 | 2 | 4 | 6> = {
  none: 0,
  sm: 2,
  md: 4,
  lg: 6,
};

export function Card({
  children,
  className,
  padding = "md",
  ...props
}: HTMLAttributes<HTMLDivElement> & { padding?: Padding }) {
  return (
    <AstryxCard padding={paddingMap[padding]} className={cn(className)} {...props}>
      {children}
    </AstryxCard>
  );
}

export function CardHeader({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mb-3 flex flex-col gap-1", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Heading level={3} className={className}>
      {children}
    </Heading>
  );
}

export function CardContent({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(className)} {...props}>
      {children}
    </div>
  );
}
