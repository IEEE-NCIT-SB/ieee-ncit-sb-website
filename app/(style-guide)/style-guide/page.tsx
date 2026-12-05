"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  Accordion,
  Alert,
  Avatar,
  AvatarGroup,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  DataTable,
  Divider,
  Input,
  Kbd,
  Modal,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Skeleton,
  SkeletonText,
  Spinner,
  Switch,
  Tabs,
  Tag,
  Textarea,
  Tooltip,
} from "@/components/ui";
import { ui } from "@/lib/design";

/* ── Layout helpers ─────────────────────────────────────────────── */
function Block({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-b border-site-line py-12">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[220px_1fr]">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ieee-navy">{title}</h2>
          {description ? <p className="mt-2 text-sm text-site-muted">{description}</p> : null}
        </div>
        <div className="space-y-6">{children}</div>
      </div>
    </section>
  );
}

function DemoRow({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="space-y-3">
      {label ? <p className="text-sm font-medium text-site-ink">{label}</p> : null}
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[var(--radius-lg)] border border-site-line bg-white p-6", className)}>{children}</div>
  );
}

function Swatch({ name, hex, token }: { name: string; hex: string; token: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="h-16 w-full rounded-[var(--radius-md)] border border-site-line" style={{ backgroundColor: hex }} />
      <div className="text-sm font-medium text-site-ink">{name}</div>
      <div className="font-mono text-xs text-site-muted">{token}</div>
      <div className="font-mono text-xs text-site-muted">{hex}</div>
    </div>
  );
}

const NAV = [
  { id: "color", label: "Color" },
  { id: "type", label: "Typography" },
  { id: "density", label: "Density & Spacing" },
  { id: "radius", label: "Radius" },
  { id: "elevation", label: "Elevation" },
  { id: "motion", label: "Motion" },
  { id: "buttons", label: "Buttons" },
  { id: "forms", label: "Form controls" },
  { id: "feedback", label: "Feedback & status" },
  { id: "data", label: "Data & media" },
  { id: "navigation", label: "Navigation & structure" },
  { id: "overlays", label: "Overlays" },
];

/* ── Page ──────────────────────────────────────────────────────── */
export default function StyleGuidePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [notify, setNotify] = useState(true);
  const [agree, setAgree] = useState(false);
  const [role, setRole] = useState("member");

  const typeScale = [
    { cls: "text-xs", name: "--type-xs", px: "15px" },
    { cls: "text-sm", name: "--type-sm", px: "16px" },
    { cls: "text-base", name: "--type-base", px: "17px" },
    { cls: "text-lg", name: "--type-lg", px: "19px" },
    { cls: "text-xl", name: "--type-xl", px: "21px" },
    { cls: "text-2xl", name: "--type-2xl", px: "25px" },
    { cls: "text-3xl", name: "--type-3xl", px: "30px" },
    { cls: "text-4xl", name: "--type-4xl", px: "36px" },
  ];

  const radiusTokens = [
    ["--radius-sm", "var(--radius-sm)"],
    ["--radius-md", "var(--radius-md)"],
    ["--radius-lg", "var(--radius-lg)"],
    ["--radius-xl", "var(--radius-xl)"],
    ["--radius-2xl", "var(--radius-2xl)"],
  ] as const;

  const shadowTokens = [
    ["--shadow-xs", "var(--shadow-xs)"],
    ["--shadow-sm", "var(--shadow-sm)"],
    ["--shadow-md", "var(--shadow-md)"],
    ["--shadow-lg", "var(--shadow-lg)"],
  ] as const;

  const tableCols = [
    { key: "name", header: "Member" },
    { key: "role", header: "Role" },
    { key: "status", header: "Status", align: "right" as const, render: (r: any) => <Tag variant={r.status === "Active" ? "success" : "neutral"}>{r.status}</Tag> },
  ];
  const tableRows = [
    { name: "Aarav Sharma", role: "Chair", status: "Active" },
    { name: "Binita Rai", role: "Secretary", status: "Active" },
    { name: "Keshav Poudel", role: "Treasurer", status: "Alumni" },
  ];

  return (
    <main className="mx-auto max-w-[1200px] px-6">
      {/* Hero */}
      <header className="py-14">
        <p className="text-sm font-semibold uppercase tracking-wide text-ieee-blue">Living style guide</p>
        <h1 className="mt-2 font-display text-5xl font-bold text-ieee-navy">IEEE NCIT Design System</h1>
        <p className="mt-4 max-w-2xl text-lg text-site-muted">
          The canonical component library and token foundation for the IEEE NCIT Student Branch site
          and CMS. Every surface below is rendered from the real <code className="rounded bg-site-tint px-1">styles/tokens/*</code>{" "}
          and <code className="rounded bg-site-tint px-1">@/components/ui</code> primitives — edit a token once, the whole
          system updates.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/style-guide#buttons">Jump to components</Button>
          <Button variant="outline" href="/">
            View the live site
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-[180px_1fr]">
        {/* Sticky nav */}
        <nav className="hidden md:block">
          <ul className="sticky top-24 space-y-1 text-sm">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="block rounded px-3 py-1.5 text-site-muted transition-colors hover:bg-site-tint hover:text-ieee-blue">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Content */}
        <div>
          {/* ── Color ── */}
          <Block id="color" title="Color" description="IEEE Brand Experience digital palette. Prefer 2–3 dominant colors; use status tones only for meaning.">
            <Panel>
              <p className="mb-3 text-sm font-medium text-site-ink">Primary</p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Swatch name="IEEE Blue" hex="#00629B" token="--ieee-blue" />
                <Swatch name="IEEE Navy" hex="#002855" token="--ieee-navy" />
                <Swatch name="Cyan" hex="#00B5E2" token="--ieee-cyan" />
                <Swatch name="Gold" hex="#C5A059" token="--ieee-gold" />
              </div>
              <Divider label="Blue scale" className="my-6" />
              <div className="grid grid-cols-5 gap-3 sm:grid-cols-10">
                {[50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((s) => (
                  <div key={s} className="text-center">
                    <div className="h-12 rounded-[var(--radius-md)] border border-site-line" style={{ backgroundColor: `var(--ieee-blue-${s})` }} />
                    <div className="mt-1 font-mono text-[10px] text-site-muted">{s}</div>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel>
              <p className="mb-3 text-sm font-medium text-site-ink">Semantic status</p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <Swatch name="Success" hex="#00843D" token="--status-success" />
                <Swatch name="Danger" hex="#BA0C2F" token="--status-danger" />
                <Swatch name="Warning" hex="#FFA300" token="--status-warning" />
              </div>
              <Divider label="Surfaces" className="my-6" />
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Swatch name="Canvas" hex="#FFFFFF" token="--site-canvas" />
                <Swatch name="Tint" hex="#EEF2F6" token="--site-tint" />
                <Swatch name="Line" hex="#D8DEE6" token="--site-line" />
                <Swatch name="Muted" hex="#64748B" token="--site-muted" />
              </div>
            </Panel>
          </Block>

          {/* ── Typography ── */}
          <Block id="type" title="Typography" description="Figtree (UI) + Montserrat (display). Comfortable body is 17px; never ship below 15px.">
            <Panel className="space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium text-site-ink">Font families</p>
                <p className="font-sans text-lg">Figtree — the quick brown fox jumps over the lazy dog.</p>
                <p className="font-display text-lg">Montserrat — the quick brown fox jumps over the lazy dog.</p>
                <p className="font-mono text-sm">JetBrains Mono — slug-2026-ieee-ncit</p>
              </div>
              <Divider />
              <div className="space-y-2">
                {typeScale.map((t) => (
                  <div key={t.cls} className="flex items-baseline gap-4">
                    <span className="w-28 shrink-0 font-mono text-xs text-site-muted">{t.cls} · {t.name}</span>
                    <span className={`${t.cls} text-site-ink`}>IEEE NCIT Student Branch</span>
                    <span className="ml-auto font-mono text-xs text-site-muted">{t.px}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </Block>

          {/* ── Density & spacing ── */}
          <Block id="density" title="Density & Spacing" description="Default density is Comfortable (Large). Controls are 44px tap targets; rhythm lives in tokens, not per-component hacks.">
            <Panel className="space-y-5">
              <DemoRow label="Control size (min-height 44px)">
                <div className="h-11 w-64 rounded-[var(--radius-md)] border border-site-line bg-white px-3.5 text-base text-site-muted">Input · 2.75rem</div>
              </DemoRow>
              <DemoRow label="Stack rhythm (--space-stack 1.5rem)">
                <div className="w-full space-y-6">
                  <div className="h-10 rounded bg-site-tint" />
                  <div className="h-10 rounded bg-site-tint" />
                </div>
              </DemoRow>
              <DemoRow label="Section gap (--space-section 2.5rem)">
                <div className="flex gap-6">
                  <div className="h-16 w-16 rounded bg-brand-50" />
                  <div className="h-16 w-16 rounded bg-brand-50" />
                </div>
              </DemoRow>
            </Panel>
          </Block>

          {/* ── Radius ── */}
          <Block id="radius" title="Radius" description="Friendly-but-not-round. Surfaces scale from chips to modals.">
            <Panel>
              <div className="flex flex-wrap gap-6">
                {radiusTokens.map(([name, val]) => (
                  <div key={name} className="text-center">
                    <div className="h-20 w-20 border border-site-line bg-white" style={{ borderRadius: val }} />
                    <div className="mt-2 font-mono text-xs text-site-muted">{name}</div>
                  </div>
                ))}
                <div className="text-center">
                  <div className="h-20 w-20 rounded-full border border-site-line bg-white" />
                  <div className="mt-2 font-mono text-xs text-site-muted">--radius-full</div>
                </div>
              </div>
            </Panel>
          </Block>

          {/* ── Elevation ── */}
          <Block id="elevation" title="Elevation" description="Soft navy-tinted shadows — calm, institutional. Avoid heavy drop shadows.">
            <Panel>
              <div className="flex flex-wrap gap-8">
                {shadowTokens.map(([name, val]) => (
                  <div key={name} className="text-center">
                    <div className="flex h-24 w-32 items-center justify-center rounded-[var(--radius-lg)] bg-white" style={{ boxShadow: val }}>
                      <span className="text-sm text-site-muted">Card</span>
                    </div>
                    <div className="mt-2 font-mono text-xs text-site-muted">{name}</div>
                  </div>
                ))}
              </div>
            </Panel>
          </Block>

          {/* ── Motion ── */}
          <Block id="motion" title="Motion" description="Keep transitions ≤ 240ms. Honor prefers-reduced-motion (already wired globally).">
            <Panel>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div><div className="font-mono text-sm text-site-ink">--dur-fast</div><div className="text-xs text-site-muted">120ms</div></div>
                <div><div className="font-mono text-sm text-site-ink">--dur-base</div><div className="text-xs text-site-muted">160ms</div></div>
                <div><div className="font-mono text-sm text-site-ink">--dur-slow</div><div className="text-xs text-site-muted">240ms</div></div>
              </div>
            </Panel>
          </Block>

          {/* ── Buttons ── */}
          <Block id="buttons" title="Buttons" description="One clear primary action per view. Never nest Link + Button — Button takes href.">
            <Panel className="space-y-6">
              <DemoRow label="Variants">
                <Button>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
              </DemoRow>
              <DemoRow label="Sizes">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
              </DemoRow>
              <DemoRow label="States">
                <Button loading>Loading</Button>
                <Button disabled>Disabled</Button>
                <Button href="#buttons">As link</Button>
              </DemoRow>
            </Panel>
          </Block>

          {/* ── Form controls ── */}
          <Block id="forms" title="Form controls" description="Use ui.* recipes from @/lib/design. Visible labels, cyan focus ring, comfortable targets.">
            <Panel className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input label="Full name" placeholder="Aarav Sharma" hint="As it appears on your IEEE membership." />
              <Input label="Email" type="email" placeholder="aarav@ieee.org" error="Enter a valid email address." />
              <Select
                label="Membership type"
                placeholder="Select…"
                options={[
                  { value: "student", label: "Student" },
                  { value: "graduate", label: "Graduate Student" },
                  { value: "associate", label: "Associate" },
                ]}
              />
              <div className="space-y-3">
                <Checkbox label="Email me about events" checked={notify} onChange={setNotify} />
                <Checkbox label="I agree to the code of conduct" checked={agree} onChange={setAgree} />
                <Checkbox label="Disabled option" disabled />
              </div>
              <div className="space-y-3">
                <RadioGroup label="Role" value={role} onChange={setRole}>
                  <Radio value="member" label="Member" />
                  <Radio value="officer" label="Officer" />
                  <Radio value="advisor" label="Advisor" />
                </RadioGroup>
              </div>
              <Textarea label="Message" placeholder="Tell us about your project…" rows={4} className="md:col-span-2" />
              <div className="space-y-3 md:col-span-2">
                <Switch label="Enable notifications" description="Receive a digest every Monday." checked={notify} onChange={setNotify} />
                <Switch label="Compact mode" disabled />
              </div>
            </Panel>
          </Block>

          {/* ── Feedback & status ── */}
          <Block id="feedback" title="Feedback & status" description="Tone carries meaning — pair color with an icon or label, never color alone.">
            <Panel className="space-y-4">
              <Alert variant="info" title="Heads up">The annual report is due by the end of the term.</Alert>
              <Alert variant="success" title="Submitted">Your event proposal was received.</Alert>
              <Alert variant="warning" title="Almost there">Two fields are still required.</Alert>
              <Alert variant="error" title="Couldn’t save" onClose={() => {}}>The server returned a 500 error. Try again.</Alert>
              <Divider label="Tags" />
              <DemoRow>
                <Tag variant="neutral">Draft</Tag>
                <Tag variant="brand" dot>Published</Tag>
                <Tag variant="cyan">Featured</Tag>
                <Tag variant="success" dot>Active</Tag>
                <Tag variant="warning">Pending</Tag>
                <Tag variant="danger" dot>Archived</Tag>
                <Tag variant="gold">Heritage</Tag>
              </DemoRow>
              <Divider label="Progress & loading" />
              <div className="space-y-4">
                <Progress value={68} label="Onboarding" showValue />
                <Progress value={40} variant="success" label="Quota" />
                <Progress indeterminate label="Syncing" />
                <div className="flex items-center gap-4 text-ieee-blue">
                  <Spinner />
                  <Spinner size="lg" />
                  <Skeleton className="h-4 w-40" />
                  <SkeletonText lines={2} className="w-56" />
                </div>
              </div>
            </Panel>
          </Block>

          {/* ── Data & media ── */}
          <Block id="data" title="Data & media" description="Avatars, groups, and the shared DataTable used across public + admin.">
            <Panel className="space-y-5">
              <DemoRow label="Avatars">
                <Avatar name="Aarav Sharma" size="sm" />
                <Avatar name="Binita Rai" size="md" status="online" />
                <Avatar name="Keshav Poudel" size="lg" status="busy" />
                <Avatar src="/placeholder-user.jpg" name="No Image" size="xl" />
              </DemoRow>
              <DemoRow label="Avatar group">
                <AvatarGroup max={3}>
                  <Avatar name="Aarav Sharma" size="sm" />
                  <Avatar name="Binita Rai" size="sm" />
                  <Avatar name="Keshav Poudel" size="sm" />
                  <Avatar name="Mira Thapa" size="sm" />
                  <Avatar name="Rohan KC" size="sm" />
                </AvatarGroup>
              </DemoRow>
              <DataTable columns={tableCols} rows={tableRows} rowKey={(r) => r.name} caption="Current executive committee" />
            </Panel>
          </Block>

          {/* ── Navigation & structure ── */}
          <Block id="navigation" title="Navigation & structure" description="Breadcrumbs, tabs, accordions, dividers, and keyboard hints.">
            <Panel className="space-y-6">
              <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Members", href: "/membership" }, { label: "Executive" }]} />
              <Tabs
                items={[
                  { value: "overview", label: "Overview", content: <p className="text-site-muted">Branch-wide metrics and recent activity.</p> },
                  { value: "events", label: "Events", content: <p className="text-site-muted">Upcoming and past events.</p> },
                  { value: "team", label: "Team", content: <p className="text-site-muted">Officers and advisors.</p> },
                ]}
              />
              <Accordion
                type="single"
                items={[
                  { value: "a", title: "How do I join?", content: <p className="text-site-muted">Any student at NCIT can become a member through the membership page.</p> },
                  { value: "b", title: "Who can publish events?", content: <p className="text-site-muted">Officers with the Events role can create and publish events.</p> },
                  { value: "c", title: "Where are meetings held?", content: <p className="text-site-muted">Typically in the CS department seminar hall — see the calendar.</p> },
                ]}
              />
              <Divider label="Or" />
              <div className="flex items-center gap-2 text-sm text-site-muted">
                Press <Kbd>⌘</Kbd> + <Kbd>K</Kbd> to search · <Tooltip content="Save changes"><Button size="sm" variant="outline">Hover me</Button></Tooltip>
              </div>
            </Panel>
          </Block>

          {/* ── Overlays ── */}
          <Block id="overlays" title="Overlays" description="Accessible modal dialog with focus trap, ESC, and scroll lock.">
            <Panel>
              <Button onClick={() => setModalOpen(true)}>Open modal</Button>
              <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Confirm submission"
                description="You’re about to publish this event to the public site."
                footer={
                  <>
                    <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
                    <Button onClick={() => setModalOpen(false)}>Publish event</Button>
                  </>
                }
              >
                <p className="text-site-muted">Published events appear immediately on the homepage and the events listing.</p>
              </Modal>
            </Panel>
          </Block>

          {/* Card example */}
          <Block id="card" title="Card" description="Surface primitive for grouping related content.">
            <Panel>
              <div className="grid gap-4 sm:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Upcoming: HackNCIT</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-site-muted">A 24-hour student hackathon. Registration opens next week.</p>
                    <div className="mt-4"><Button size="sm">Learn more</Button></div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Member spotlight</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-site-muted">Meet the team building our open-source tooling this term.</p>
                    <div className="mt-4"><Button size="sm" variant="outline">Read story</Button></div>
                  </CardContent>
                </Card>
              </div>
            </Panel>
            <p className="mt-8 text-sm text-site-muted">
              Full component APIs, accessibility notes, and anti-patterns are documented in the
              repository’s <span className="font-medium text-site-ink">DESIGN-SYSTEM.md</span>.
            </p>
          </Block>
        </div>
      </div>
    </main>
  );
}
