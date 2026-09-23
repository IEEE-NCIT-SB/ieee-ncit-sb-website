import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../lib/db/schema";
import { hashPassword } from "../lib/auth/password";

const databaseUrl =
  process.env.DATABASE_URL ||
  "postgresql://ieee_ncit:ieee_ncit_secret@localhost:5432/ieee_ncit";
const queryClient = postgres(databaseUrl);
const db = drizzle(queryClient, { schema });

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Local/dev default passwords (override with SEED_ADMIN_PASSWORD / SEED_OFFICER_PASSWORD). */
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "admin123";
const OFFICER_PASSWORD = process.env.SEED_OFFICER_PASSWORD || "officer123";

type TeamSeed = {
  name: string;
  role: string;
  email: string | null;
  photo: string | null;
  linkedin: string | null;
  github: string | null;
  twitter: string | null;
  displayOrder: number;
  isActive: boolean;
  academicYear: string;
};

function loadTeamRoster(): TeamSeed[] {
  const raw = JSON.parse(
    readFileSync(join(__dirname, "../data/team-members.json"), "utf8"),
  ) as Array<TeamSeed & { source?: string }>;
  return raw.map(({ source: _source, ...member }) => member);
}

async function seed() {
  console.log("Seeding database...");

  const roster = loadTeamRoster();
  const chair = roster.find((m) => m.role === "Chair");
  const adminHash = hashPassword(ADMIN_PASSWORD);
  const officerHash = hashPassword(OFFICER_PASSWORD);

  await db
    .insert(schema.users)
    .values({
      id: "admin-user-id",
      email: "admin@ncit.edu.np",
      name: "Branch Admin",
      role: "admin",
      isActive: true,
      passwordHash: adminHash,
    })
    .onConflictDoUpdate({
      target: schema.users.id,
      set: { passwordHash: adminHash, role: "admin", isActive: true },
    });

  await db
    .insert(schema.users)
    .values({
      id: "officer-user-id",
      email: chair?.email || "chair@ncit.edu.np",
      name: chair?.name || "Student Branch Chair",
      role: "officer",
      isActive: true,
      passwordHash: officerHash,
    })
    .onConflictDoUpdate({
      target: schema.users.id,
      set: {
        passwordHash: officerHash,
        role: "officer",
        isActive: true,
        name: chair?.name || "Student Branch Chair",
        email: chair?.email || "chair@ncit.edu.np",
      },
    });

  // Also ensure email unique conflict path updates password when id differs
  await db
    .update(schema.users)
    .set({ passwordHash: adminHash })
    .where(eq(schema.users.email, "admin@ncit.edu.np"));

  console.log(`Admin login: admin@ncit.edu.np / ${ADMIN_PASSWORD}`);
  console.log(`Officer login: ${chair?.email || "chair@ncit.edu.np"} / ${OFFICER_PASSWORD}`);

  const authorId = "admin-user-id";

  // Global role catalog (display order for the public team page)
  const roleSeed = new Map<string, { title: string; displayOrder: number; isAdvisor: boolean }>();
  for (const member of roster) {
    const prev = roleSeed.get(member.role);
    if (!prev || member.displayOrder < prev.displayOrder) {
      roleSeed.set(member.role, {
        title: member.role,
        displayOrder: member.displayOrder,
        isAdvisor: member.role.toLowerCase().includes("advisor"),
      });
    }
  }
  const roleRows = [...roleSeed.values()].sort((a, b) => a.displayOrder - b.displayOrder);
  if (roleRows.length > 0) {
    await db
      .insert(schema.teamRoles)
      .values(
        roleRows.map((r) => ({
          title: r.title,
          slug: r.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
          displayOrder: r.displayOrder,
          isAdvisor: r.isAdvisor,
        })),
      )
      .onConflictDoNothing();
    console.log(`Seeded ${roleRows.length} team roles`);
  }

  // Team bodies (academic years) — members attach to a body
  const yearSeed = new Map<string, number>();
  for (const member of roster) {
    const prev = yearSeed.get(member.academicYear);
    if (prev === undefined || member.displayOrder < prev) {
      yearSeed.set(member.academicYear, member.displayOrder);
    }
  }
  const yearRows = [...yearSeed.entries()]
    .map(([label], i) => ({
      label,
      slug: label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      displayOrder: i + 1,
      isCurrent: true,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
  // Only the newest year is current if multiple
  if (yearRows.length > 1) {
    yearRows.forEach((y, idx) => {
      y.isCurrent = idx === yearRows.length - 1;
      y.displayOrder = idx + 1;
    });
  }

  const bodyByLabel = new Map<string, number>();
  if (yearRows.length > 0) {
    for (const y of yearRows) {
      const [row] = await db
        .insert(schema.teamBodies)
        .values(y)
        .onConflictDoNothing()
        .returning();
      if (row) bodyByLabel.set(row.label, row.id);
    }
    // Load ids if conflict skipped
    const existingBodies = await db.select().from(schema.teamBodies);
    for (const b of existingBodies) bodyByLabel.set(b.label, b.id);
    console.log(`Seeded ${bodyByLabel.size} team bodies`);
  }

  await db.insert(schema.teamMembers).values(
    roster.map((member) => ({
      ...member,
      bodyId: bodyByLabel.get(member.academicYear) ?? null,
      userId: member.role === "Chair" ? "officer-user-id" : null,
    })),
  );
  console.log(`Seeded ${roster.length} team members from data/team-members.json`);

  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  await db
    .insert(schema.events)
    .values([
      {
        title: "NCIT Tech Summit & Speaker Series 2026",
        slug: "ncit-tech-summit-2026",
        description:
          "<p>Join us for an inspiring session featuring speakers on AI, Quantum Computing, and engineering standards.</p>",
        shortDescription: "Annual technical summit featuring key speakers on emerging technologies.",
        category: "seminar",
        status: "published",
        startDate: nextMonth,
        venue: "NCIT Seminar Hall, Balkumari",
        isOnline: false,
        registrationOpen: true,
        createdBy: authorId,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(schema.posts)
    .values([
      {
        title: "Navigating the Quantum Computing Frontier: A Student Perspective",
        slug: "quantum-computing-frontier",
        content:
          "<p>Quantum computing has emerged from theoretical physics into a tangible reality. Undergraduate students can begin with open-source tools like IBM Qiskit.</p>",
        excerpt:
          "A student perspective on the future of quantum computing and how to start learning today.",
        status: "published",
        publishedAt: new Date(),
        authorId,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(schema.pages)
    .values([
      {
        title: "Code of Conduct",
        slug: "code-of-conduct",
        content:
          "<p>All members of IEEE NCIT Student Branch are expected to uphold IEEE's code of ethics and foster an inclusive technical community.</p>",
        excerpt: "Our community guidelines",
        status: "published",
        publishedAt: new Date(),
        createdBy: authorId,
        seoTitle: "Code of Conduct | IEEE NCIT",
      },
    ])
    .onConflictDoNothing();

  const [primaryMenu] = await db
    .insert(schema.menus)
    .values({ name: "Primary Navigation", location: "primary" })
    .onConflictDoNothing()
    .returning();

  const [footerMenu] = await db
    .insert(schema.menus)
    .values({ name: "Footer Navigation", location: "footer" })
    .onConflictDoNothing()
    .returning();

  if (primaryMenu) {
    await db.insert(schema.menuItems).values([
      { menuId: primaryMenu.id, label: "Home", href: "/", displayOrder: 0 },
      { menuId: primaryMenu.id, label: "Events", href: "/events", displayOrder: 1 },
      { menuId: primaryMenu.id, label: "Blog", href: "/blog", displayOrder: 2 },
      { menuId: primaryMenu.id, label: "Team", href: "/team", displayOrder: 3 },
      { menuId: primaryMenu.id, label: "Gallery", href: "/gallery", displayOrder: 4 },
      { menuId: primaryMenu.id, label: "Contact", href: "/contact", displayOrder: 5 },
    ]);
  }

  if (footerMenu) {
    await db.insert(schema.menuItems).values([
      { menuId: footerMenu.id, label: "About Us", href: "/about", displayOrder: 0 },
      { menuId: footerMenu.id, label: "Join IEEE", href: "https://ieee.org/join", displayOrder: 1, isExternal: true },
      { menuId: footerMenu.id, label: "IEEE Xplore", href: "https://ieeexplore.ieee.org", displayOrder: 2, isExternal: true },
      { menuId: footerMenu.id, label: "IEEE Spectrum", href: "https://spectrum.ieee.org", displayOrder: 3, isExternal: true },
    ]);
  }

  await db.insert(schema.homepageSections).values([
    {
      type: "hero",
      title: "Hero",
      enabled: true,
      displayOrder: 0,
      content: {
        headline: "Fostering Technical Innovation & Leadership",
        subheadline:
          "Welcome to the IEEE Student Branch at Nepal College of Information Technology.",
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
          { text: "Membership Drive 2026 is live.", link: "/membership" },
        ],
      },
    },
    { type: "events_preview", title: "Upcoming Events", enabled: true, displayOrder: 3, content: {} },
    { type: "posts_preview", title: "Latest from the Blog", enabled: true, displayOrder: 4, content: {} },
    {
      type: "cta",
      title: "Join CTA",
      enabled: true,
      displayOrder: 5,
      content: {
        headline: "Ready to join IEEE NCIT?",
        body: "Access workshops, mentorship, and a global professional network.",
        cta: { label: "Membership Guide", href: "/membership" },
      },
    },
  ]);

  await db
    .insert(schema.siteSettings)
    .values([
      { key: "stat_members", value: "120+" },
      { key: "stat_events", value: "45+" },
      { key: "stat_awards", value: "8+" },
      { key: "stat_years", value: "4+" },
      { key: "contact_email", value: "ieee@ncit.edu.np" },
    ])
    .onConflictDoNothing();

  console.log("Database seeded successfully!");
  await queryClient.end();
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
