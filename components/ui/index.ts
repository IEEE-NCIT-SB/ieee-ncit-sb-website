/**
 * IEEE NCIT — UI primitives barrel
 * ------------------------------------------------------------------
 * Import everything from `@/components/ui`.
 *
 * All primitives are token-driven (styles/tokens/*), accessible, and
 * IEEE-branded. Keep new public components here so the design system
 * stays a single, importable surface.
 *
 * Conventions:
 *   - Use `ui.*` recipes from `@/lib/design` for form fields.
 *   - Never nest <Link><Button/></Link> — Button accepts `href`.
 *   - Icons: lucide-react only.
 */

// Foundations-adjacent (form + surface)
export { Button } from "./button";
export { Input } from "./input";
export { Textarea } from "./textarea";
export { Card, CardHeader, CardTitle, CardContent } from "./card";
export { Badge } from "./badge";

// Feedback & status
export { Alert } from "./alert";
export { Tag } from "./tag";
export { Progress } from "./progress";
export { Spinner } from "./spinner";
export { Skeleton, SkeletonText } from "./skeleton";

// Data & media
export { Avatar, AvatarGroup } from "./avatar";
export { DataTable } from "./table";

// Forms & toggles
export { Switch } from "./switch";
export { Checkbox } from "./checkbox";
export { Radio, RadioGroup } from "./radio";
export { Select } from "./select";

// Navigation & structure
export { Breadcrumb } from "./breadcrumb";
export { Tabs } from "./tabs";
export { Accordion } from "./accordion";
export { Tooltip } from "./tooltip";
export { Divider } from "./divider";
export { Kbd } from "./kbd";
export { Modal } from "./modal";
