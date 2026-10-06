import { listHomepageSections, saveHomepageSection } from "@/lib/actions/menus";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import { homepageSections } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { DashboardActionForm, DashboardSubmitButton, PageHeader, Panel } from "@/components/dashboard";
import { HomepageSectionFields } from "@/components/dashboard/homepage-section-fields";
import { ui } from "@/lib/design";

export const dynamic = "force-dynamic";

type HomepageSectionType = typeof homepageSections.$inferSelect["type"];

const sectionGuides: Record<HomepageSectionType, { label: string; location: string; description: string }> = {
  hero: {
    label: "Opening section",
    location: "Top of homepage",
    description: "The first headline, supporting message, and two buttons visitors see.",
  },
  announcements: {
    label: "Announcements & banners",
    location: "Directly below the opening section",
    description: "Publish short notices or a larger campaign banner for a special occasion, event, or membership drive.",
  },
  events_preview: {
    label: "Upcoming events",
    location: "Events area",
    description: "Automatically shows published events whose dates are still ahead.",
  },
  posts_preview: {
    label: "Latest articles",
    location: "Blog area",
    description: "Automatically shows the latest published blog posts.",
  },
  stats: {
    label: "Branch facts",
    location: "Near the bottom of the homepage",
    description: "A short proof strip for figures such as members, events, awards, or years active.",
  },
  cta: {
    label: "Membership invitation",
    location: "Bottom of homepage",
    description: "The closing invitation and button that point visitors to membership information.",
  },
};

const homepageOrder: HomepageSectionType[] = [
  "hero",
  "announcements",
  "events_preview",
  "posts_preview",
  "stats",
  "cta",
];

async function ensureDefaultSections() {
  const existing = await listHomepageSections();
  if (existing.length > 0) return existing;

  await db.insert(homepageSections).values([
    {
      type: "hero",
      title: "Hero",
      enabled: true,
      displayOrder: 0,
      content: {
        headline: "Fostering Technical Innovation & Leadership",
        subheadline:
          "Welcome to the IEEE Student Branch at Nepal College of Information Technology. We empower students with workshops, hackathons, and professional networking.",
        primaryCta: { label: "Join Student Branch", href: "/membership" },
        secondaryCta: { label: "Explore Events", href: "/events" },
      },
    },
    {
      type: "stats",
      title: "Stats",
      enabled: true,
      displayOrder: 1,
      content: {
        items: [
          { label: "Active Members", value: "120+" },
          { label: "Events Organized", value: "45+" },
          { label: "Awards & Grants", value: "8+" },
          { label: "Years Active", value: "4+" },
        ],
      },
    },
    {
      type: "announcements",
      title: "Announcements",
      enabled: true,
      displayOrder: 2,
      content: {
        items: [
          { text: "Welcome to the IEEE NCIT Student Branch portal!", link: "/about" },
          { text: "IEEE Student Membership Drive 2026 is live.", link: "/membership" },
        ],
      },
    },
    {
      type: "events_preview",
      title: "Upcoming Events",
      enabled: true,
      displayOrder: 3,
      content: {},
    },
    {
      type: "posts_preview",
      title: "Latest from the Blog",
      enabled: true,
      displayOrder: 4,
      content: {},
    },
    {
      type: "cta",
      title: "Join CTA",
      enabled: true,
      displayOrder: 5,
      content: {
        headline: "Ready to join IEEE NCIT?",
        body: "Become a member and access workshops, mentorship, and a global professional network.",
        cta: { label: "Membership Guide", href: "/membership" },
      },
    },
  ]);

  return listHomepageSections();
}

export default async function HomepageAdminPage() {
  const sections = await ensureDefaultSections();
  const orderedSections = [...sections].sort(
    (a, b) => homepageOrder.indexOf(a.type) - homepageOrder.indexOf(b.type),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Homepage content"
        description="Choose what visitors see, edit each section in plain fields, and schedule notices or seasonal banners. Changes appear on the public homepage after saving."
        actions={
          <Button href="/" variant="outline" className="w-full sm:w-auto">
            View public homepage
          </Button>
        }
      />

      <div className="space-y-4" aria-label="Homepage sections in display order">
      {orderedSections.map((section, index) => {
        const guide = sectionGuides[section.type];
        const hasPublicHeading = section.type === "events_preview" || section.type === "posts_preview";

        return (
        <Panel key={section.id} padding="md">
          <DashboardActionForm
            action={saveHomepageSection}
            successTitle="Homepage updated"
            successMessage={`${guide.label} settings have been saved.`}
            errorMessage="Review the section fields and any required banner date range, then try again."
            className="space-y-6"
          >
            <input type="hidden" name="id" value={section.id} />
            <input type="hidden" name="displayOrder" value={section.displayOrder} />
            {!hasPublicHeading ? <input type="hidden" name="title" value={section.title ?? ""} /> : null}

            <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ieee-blue">
                  {String(index + 1).padStart(2, "0")} · {guide.location}
                </p>
                <h2 className={`${ui.sectionTitle} mt-1`}>{guide.label}</h2>
                <p className="mt-1 max-w-3xl text-sm text-slate-600">{guide.description}</p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--dash-border)] bg-white px-3 py-2.5 text-sm font-semibold text-ieee-navy focus-within:ring-2 focus-within:ring-ieee-cyan/60">
                <input
                  type="checkbox"
                  name="enabled"
                  value="true"
                  defaultChecked={section.enabled}
                  className="h-5 w-5 cursor-pointer rounded border-[var(--dash-border)] text-ieee-blue focus:ring-ieee-cyan"
                />
                Show on homepage
              </label>
            </div>

            {hasPublicHeading ? (
              <Input
                name="title"
                defaultValue={section.title ?? ""}
                label="Heading shown on the homepage"
              />
            ) : null}

            <HomepageSectionFields
              sectionType={section.type}
              initialContent={section.content ?? {}}
            />

            <div className="flex justify-end">
              <DashboardSubmitButton pendingLabel="Saving…">Save changes</DashboardSubmitButton>
            </div>
          </DashboardActionForm>
        </Panel>
        );
      })}
      </div>
    </div>
  );
}
