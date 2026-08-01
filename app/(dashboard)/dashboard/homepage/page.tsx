import { listHomepageSections, saveHomepageSection } from "@/lib/actions/menus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import { homepageSections } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ieee-navy">Homepage Sections</h1>
        <p className="text-sm text-slate-500">
          Typed sections only — enable, reorder, and edit JSON content (not a freeform builder).
        </p>
      </div>

      {sections.map((section) => (
        <form
          key={section.id}
          action={saveHomepageSection}
          className="space-y-3 rounded-xl border border-slate-200 bg-white p-6"
        >
          <input type="hidden" name="id" value={section.id} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold capitalize text-ieee-navy">{section.type.replace("_", " ")}</h2>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="enabled" value="true" defaultChecked={section.enabled} />
              Enabled
            </label>
          </div>
          <Input name="title" defaultValue={section.title ?? ""} label="Title" />
          <Input name="displayOrder" type="number" defaultValue={section.displayOrder} label="Order" />
          <div>
            <label className="mb-1 block text-sm font-medium">Content (JSON)</label>
            <textarea
              name="content"
              defaultValue={JSON.stringify(section.content ?? {}, null, 2)}
              className="min-h-40 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs"
            />
          </div>
          <Button type="submit">Save Section</Button>
        </form>
      ))}
    </div>
  );
}
