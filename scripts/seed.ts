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
  const students = raw.map(({ source: _source, ...member }) => member);
  const advisor: TeamSeed = {
    name: "Er. Subash Gautam",
    role: "Faculty Advisor",
    email: "subash.gautam@ncit.edu.np",
    photo: null,
    linkedin: "https://www.linkedin.com/school/ncitnepal/",
    github: null,
    twitter: null,
    displayOrder: 0,
    isActive: true,
    academicYear: "2025-2026",
  };
  return [advisor, ...students];
}

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("The demo seed is disabled in production. Create production users through the admin onboarding procedure.");
  }

  console.log("Seeding database with rich IEEE NCIT Student Branch data...");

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
    const existingBodies = await db.select().from(schema.teamBodies);
    for (const b of existingBodies) bodyByLabel.set(b.label, b.id);
    console.log(`Seeded ${bodyByLabel.size} team bodies`);
  }

  await db.delete(schema.teamMembers);
  await db.insert(schema.teamMembers).values(
    roster.map((member) => ({
      ...member,
      bodyId: bodyByLabel.get(member.academicYear) ?? null,
      userId: member.role === "Chair" ? "officer-user-id" : null,
    })),
  );
  console.log(`Seeded ${roster.length} team members from data/team-members.json`);

  // Dates for rich events
  const inTwoWeeks = new Date();
  inTwoWeeks.setDate(inTwoWeeks.getDate() + 14);

  const inThreeWeeks = new Date();
  inThreeWeeks.setDate(inThreeWeeks.getDate() + 21);

  const inOneMonth = new Date();
  inOneMonth.setMonth(inOneMonth.getMonth() + 1);

  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

  const fiveMonthsAgo = new Date();
  fiveMonthsAgo.setMonth(fiveMonthsAgo.getMonth() - 5);

  const sevenMonthsAgo = new Date();
  sevenMonthsAgo.setMonth(sevenMonthsAgo.getMonth() - 7);

  // Seed examples stay in drafts until an officer verifies dates, details, and images.
  // Reset & reseed event examples with cover images
  await db.delete(schema.eventAttendees);
  await db.delete(schema.events);
  await db
    .insert(schema.events)
    .values([
      {
        title: "NCIT Tech Summit & Speaker Series 2026",
        slug: "ncit-tech-summit-2026",
        description:
          "<p>Talks and demonstrations on computing and engineering, hosted by the IEEE NCIT Student Branch.</p>",
        shortDescription:
          "Talks and demonstrations on computing and engineering.",
        category: "seminar",
        status: "draft",
        startDate: inOneMonth,
        venue: "NCIT Main Auditorium, Balkumari",
        isOnline: false,
        coverImage: "/images/events/ncit-tech-summit-2026.svg",
        registrationOpen: true,
        createdBy: authorId,
      },
      {
        title: "IEEE Xtreme Preparation Session",
        slug: "ieeextreme-20-bootcamp",
        description:
          "<p>Practice algorithms and team problem-solving ahead of the IEEE Xtreme programming competition.</p>",
        shortDescription:
          "A practice session for students preparing for IEEE Xtreme.",
        category: "competition",
        status: "draft",
        startDate: inTwoWeeks,
        venue: "NCIT Computer Lab 4 & Virtual Hybrid",
        isOnline: false,
        coverImage: "/images/events/ieeextreme-20-bootcamp.svg",
        registrationOpen: true,
        createdBy: authorId,
      },
      {
        title: "IEEE Women in Engineering: Tech Leadership Symposium",
        slug: "wie-leadership-symposium-2026",
        description:
          "<p>A student event about technical careers and leadership, organized by the IEEE NCIT Women in Engineering group.</p>",
        shortDescription:
          "Talks and discussion about engineering careers and leadership.",
        category: "workshop",
        status: "draft",
        startDate: inThreeWeeks,
        venue: "Seminar Hall 2, NCIT Campus",
        isOnline: false,
        coverImage: "/images/events/wie-tech-leadership.svg",
        registrationOpen: true,
        createdBy: authorId,
      },
      {
        title: "Build an IoT Sensor with ESP32",
        slug: "iot-embedded-systems-workshop",
        description:
          "<p>An introductory workshop on microcontrollers, sensors, and sending data from an ESP32 board.</p>",
        shortDescription:
          "An introduction to ESP32, sensors, and connected devices.",
        category: "workshop",
        status: "draft",
        startDate: threeMonthsAgo,
        venue: "NCIT Electronics & Hardware Lab",
        isOnline: false,
        coverImage: "/images/events/iot-embedded-esp32.svg",
        registrationOpen: false,
        gallery: [
          "/images/team/01-rajan-raj-acharya.jpeg",
          "/images/team/02-sanjana-paudel.jpeg",
          "/images/team/03-puspa-regmi.jpeg",
          "/images/team/05-apil-khadka.jpg",
        ],
        createdBy: authorId,
      },
      {
        title: "Regional Autonomous Robotics Challenge 2025",
        slug: "robotics-challenge-2025",
        description:
          "<p>Student teams worked on robotics challenges involving line following, obstacle navigation, and path planning.</p>",
        shortDescription:
          "Robotics challenges in navigation and path planning.",
        category: "competition",
        status: "draft",
        startDate: fiveMonthsAgo,
        venue: "NCIT Central Arena & Basketball Court",
        isOnline: false,
        coverImage: "/images/events/autonomous-robotics-challenge.svg",
        registrationOpen: false,
        gallery: [
          "/images/team/06-ishbarna-kafle.jpg",
          "/images/team/07-niraj-bhatta.jpg",
          "/images/team/08-krishma-paudel.jpg",
          "/images/team/09-umesh-paneru.jpeg",
        ],
        createdBy: authorId,
      },
      {
        title: "Getting Started with Git and Open Source",
        slug: "git-open-source-ieee-standards",
        description:
          "<p>A practical introduction to version control, Git workflows, and contributing to open-source projects.</p>",
        shortDescription:
          "Learn basic Git workflows and how to contribute to open source.",
        category: "workshop",
        status: "draft",
        startDate: sevenMonthsAgo,
        venue: "NCIT Computer Center",
        isOnline: false,
        coverImage: "/images/events/open-source-git-workshop.svg",
        registrationOpen: false,
        gallery: [
          "/images/team/10-sandesh-khadka.jpg",
          "/images/team/11-suprim-joshi.jpg",
          "/images/team/12-dipjal-deuja.jpg",
          "/images/team/13-sanjog-sharma.jpg",
        ],
        createdBy: authorId,
      },
    ])
    .onConflictDoNothing();
  console.log("Seeded six event examples as drafts for officer review.");

  // Reset & reseed technical posts
  await db.delete(schema.postTags);
  await db.delete(schema.posts);
  const seededPosts = await db
    .insert(schema.posts)
    .values([
      {
        title: "Getting Started with Quantum Computing",
        slug: "quantum-computing-frontier",
        coverImage: "/images/blog/quantum-computing-frontier.svg",
        content: `
<h2>What makes quantum computing different?</h2>
<p>Quantum computers use quantum states to process information. Current systems are specialized and limited; they are not a faster replacement for everyday computers.</p>

<h3>How to start learning</h3>
<p>Students can begin with basic linear algebra and quantum concepts, then use educational simulators to build and test simple circuits.</p>

<ul>
  <li>Learn how qubits, gates, and measurement work.</li>
  <li>Run a small circuit in a simulator.</li>
  <li>Compare the result with a classical approach.</li>
</ul>
        `,
        excerpt:
          "A short introduction to quantum circuits, simulators, and what students can learn first.",
        status: "draft",
        publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        authorId,
      },
      {
        title: "Preparing for IEEE Xtreme as a Team",
        slug: "ieeextreme-19-top-placement-journey",
        coverImage: "/images/blog/ieeextreme-podium-journey.svg",
        content: `
<h2>Practice before competition day</h2>
<p>IEEE Xtreme is a timed programming competition for student teams. Reviewing algorithms and practicing with a time limit can help a team work more confidently.</p>

<h3>Plan how to work together</h3>
<p>Before competing, agree on how to read problems, divide work, test solutions, and ask a teammate to review an approach.</p>
<ol>
  <li>Review core data structures and algorithms.</li>
  <li>Practice with past problems and a timer.</li>
  <li>Discuss trade-offs and edge cases as a team.</li>
</ol>
        `,
        excerpt:
          "Practical ways to prepare, divide work, and review solutions before a team programming contest.",
        status: "draft",
        publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        authorId,
      },
      {
        title: "Getting Started with an IoT Sensor Project",
        slug: "iot-sensor-mesh-kathmandu-schools",
        coverImage: "/images/blog/iot-air-quality-mesh.svg",
        content: `
<h2>Start with one sensor</h2>
<p>An IoT project can combine a sensor, a microcontroller, and a way to read or display measurements. A small prototype is a useful place to learn how these parts work together.</p>

<h3>Build in steps</h3>
<p>Begin with a sensor reading, check that the values are sensible, then decide how to store or display them. Add network communication after the basic circuit works.</p>

<p>Document the wiring, code, and limitations so another student can repeat the experiment.</p>
        `,
        excerpt:
          "A simple way to approach a sensor, microcontroller, and data display project.",
        status: "draft",
        publishedAt: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000),
        authorId,
      },
      {
        title: "Women in Engineering at NCIT",
        slug: "women-in-stem-ncit-horizons",
        coverImage: "/images/blog/wie-stem-horizons.svg",
        content: `
<h2>Connect through Women in Engineering</h2>
<p>The IEEE Women in Engineering affinity group connects students interested in engineering and technology.</p>

<p>Activities can include technical discussions, peer connections, and conversations about engineering careers. Check the branch events page for current activities.</p>
        `,
        excerpt:
          "Learn about the IEEE Women in Engineering group and find current branch activities.",
        status: "draft",
        publishedAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
        authorId,
      },
      {
        title: "How IEEE Standards Support Networks",
        slug: "demystifying-ieee-standards-networking",
        coverImage: "/images/blog/ieee-standards-networking.svg",
        content: `
<h2>Shared rules help devices communicate</h2>
<p>IEEE 802 standards describe parts of wired and wireless networking. Shared specifications help equipment from different vendors communicate reliably.</p>

<h3>Where to learn more</h3>
<p>Students can use IEEE Xplore and IEEE standards resources to read about network protocols and how they are developed.</p>
        `,
        excerpt:
          "A concise look at how shared IEEE specifications support wired and wireless networks.",
        status: "draft",
        publishedAt: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000),
        authorId,
      },
    ])
    .onConflictDoNothing()
    .returning();

  console.log("Seeded five article examples as drafts for officer review.");

  // Tags
  const tagRows = [
    { name: "Quantum", slug: "quantum" },
    { name: "Competitive Programming", slug: "competitive-programming" },
    { name: "IoT & Hardware", slug: "iot-hardware" },
    { name: "Women in Engineering", slug: "wie" },
    { name: "Research", slug: "research" },
    { name: "Standards", slug: "standards" },
  ];

  for (const t of tagRows) {
    await db.insert(schema.tags).values(t).onConflictDoNothing();
  }
  const allTags = await db.select().from(schema.tags);
  const tagMap = new Map(allTags.map((t) => [t.slug, t.id]));

  // Link post tags
  const allPosts = await db.select().from(schema.posts);
  const tagMappings: Record<string, string[]> = {
    "quantum-computing-frontier": ["quantum", "research"],
    "ieeextreme-19-top-placement-journey": ["competitive-programming"],
    "iot-sensor-mesh-kathmandu-schools": ["iot-hardware", "research"],
    "women-in-stem-ncit-horizons": ["wie"],
    "demystifying-ieee-standards-networking": ["standards", "research"],
  };

  for (const p of allPosts) {
    const slugs = tagMappings[p.slug] || [];
    for (const slug of slugs) {
      const tagId = tagMap.get(slug);
      if (tagId) {
        await db
          .insert(schema.postTags)
          .values({ postId: p.id, tagId })
          .onConflictDoNothing();
      }
    }
  }
  console.log("Linked tags and posts");

  // Code of Conduct page
  await db
    .insert(schema.pages)
    .values([
      {
        title: "Code of Conduct",
        slug: "code-of-conduct",
        content:
          "<p>All members of the IEEE NCIT Student Branch are expected to uphold IEEE's code of ethics, practice collaborative integrity, and foster an inclusive, respectful technical community.</p>",
        excerpt: "Official community guidelines and technical ethics for branch members.",
        status: "published",
        publishedAt: new Date(),
        createdBy: authorId,
        seoTitle: "Code of Conduct | IEEE NCIT Student Branch",
      },
    ])
    .onConflictDoNothing();

  // Menus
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
      { menuId: primaryMenu.id, label: "About", href: "/about", displayOrder: 1 },
      { menuId: primaryMenu.id, label: "Events", href: "/events", displayOrder: 2 },
      { menuId: primaryMenu.id, label: "Membership", href: "/membership", displayOrder: 3 },
      { menuId: primaryMenu.id, label: "Team", href: "/team", displayOrder: 4 },
      { menuId: primaryMenu.id, label: "Achievements", href: "/achievements", displayOrder: 5 },
      { menuId: primaryMenu.id, label: "Gallery", href: "/gallery", displayOrder: 6 },
      { menuId: primaryMenu.id, label: "Blog", href: "/blog", displayOrder: 7 },
      { menuId: primaryMenu.id, label: "Contact", href: "/contact", displayOrder: 8 },
    ]);
  }

  if (footerMenu) {
    await db.insert(schema.menuItems).values([
      { menuId: footerMenu.id, label: "About Us", href: "/about", displayOrder: 0 },
      { menuId: footerMenu.id, label: "Events & Workshops", href: "/events", displayOrder: 1 },
      { menuId: footerMenu.id, label: "Student Membership", href: "/membership", displayOrder: 2 },
      { menuId: footerMenu.id, label: "Executive Committee", href: "/team", displayOrder: 3 },
      { menuId: footerMenu.id, label: "Awards & Recognition", href: "/achievements", displayOrder: 4 },
      { menuId: footerMenu.id, label: "Photo Gallery", href: "/gallery", displayOrder: 5 },
      { menuId: footerMenu.id, label: "Articles & Blog", href: "/blog", displayOrder: 6 },
      { menuId: footerMenu.id, label: "Contact Us", href: "/contact", displayOrder: 7 },
      { menuId: footerMenu.id, label: "IEEE Xplore Library", href: "https://ieeexplore.ieee.org", displayOrder: 8, isExternal: true },
      { menuId: footerMenu.id, label: "IEEE Spectrum", href: "https://spectrum.ieee.org", displayOrder: 9, isExternal: true },
      { menuId: footerMenu.id, label: "IEEE Collabratec", href: "https://ieee-collabratec.ieee.org", displayOrder: 10, isExternal: true },
    ]);
  }

  // Homepage sections (idempotent: seed only when empty)
  const existingSections = await db
    .select({ id: schema.homepageSections.id })
    .from(schema.homepageSections)
    .limit(1);

  if (existingSections.length === 0) {
    await db.insert(schema.homepageSections).values([
    {
      type: "hero",
      title: "Hero",
      enabled: true,
      displayOrder: 0,
      content: {
        headline: "Learn and build with IEEE NCIT",
        subheadline:
          "Workshops, student projects, and IEEE activities at Nepal College of Information Technology.",
        primaryCta: { label: "Membership guide", href: "/membership" },
        secondaryCta: { label: "See events", href: "/events" },
      },
    },
    {
      type: "announcements",
      title: "Announcements",
      enabled: true,
      displayOrder: 2,
      content: {
        items: [
          { text: "Interested in IEEE student membership? See the steps and current dues.", link: "/membership" },
          { text: "See upcoming talks, workshops, and student activities.", link: "/events" },
        ],
      },
    },
    { type: "events_preview", title: "Upcoming Events", enabled: true, displayOrder: 3, content: {} },
    { type: "posts_preview", title: "Latest Technical Articles", enabled: true, displayOrder: 4, content: {} },
    {
      type: "cta",
      title: "Join CTA",
      enabled: true,
      displayOrder: 5,
      content: {
        headline: "Ready to join IEEE NCIT?",
        body: "Explore membership options and find out how to take part in IEEE NCIT activities.",
        cta: { label: "View membership guide", href: "/membership" },
      },
    },
    ]);
  }

  await db
    .insert(schema.siteSettings)
    .values([
      { key: "contact_email", value: "ieee@ncit.edu.np" },
    ])
    .onConflictDoNothing();

  console.log("Database seeded. Example events and articles remain drafts until an officer verifies them.");
  await queryClient.end();
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
