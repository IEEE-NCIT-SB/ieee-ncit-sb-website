import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Code,
  Compass,
  Cpu,
  Eye,
  Globe,
  GraduationCap,
  Heart,
  Layers,
  Mail,
  Rocket,
  Shield,
  Sparkles,
  Target,
  Trophy,
  UserRound,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICON_REGISTRY = {
  "arrow-right": ArrowRight,
  award: Award,
  "book-open": BookOpen,
  calendar: Calendar,
  code: Code,
  compass: Compass,
  cpu: Cpu,
  eye: Eye,
  globe: Globe,
  "graduation-cap": GraduationCap,
  heart: Heart,
  layers: Layers,
  mail: Mail,
  rocket: Rocket,
  shield: Shield,
  sparkles: Sparkles,
  target: Target,
  trophy: Trophy,
  "user-round": UserRound,
  users: Users,
  zap: Zap,
} as const satisfies Record<string, LucideIcon>;

export type SiteIconName = keyof typeof ICON_REGISTRY;

export const SITE_ICON_NAMES = Object.keys(ICON_REGISTRY) as [SiteIconName, ...SiteIconName[]];

export function getSiteIcon(name: string | undefined): LucideIcon {
  if (name && name in ICON_REGISTRY) {
    return ICON_REGISTRY[name as SiteIconName];
  }
  return Sparkles;
}
