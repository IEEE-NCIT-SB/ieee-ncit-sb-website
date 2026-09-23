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

  // Reset & reseed events dataset with photo galleries and cover images
  await db.delete(schema.eventAttendees);
  await db.delete(schema.events);
  await db
    .insert(schema.events)
    .values([
      {
        title: "NCIT Tech Summit & Speaker Series 2026",
        slug: "ncit-tech-summit-2026",
        description:
          "<p>Join us for an inspiring session featuring keynote speakers on Artificial Intelligence, Quantum Computing, and global IEEE engineering standards. Network with industry leaders, faculty researchers, and student innovators across Nepal.</p>",
        shortDescription:
          "Annual flagship summit featuring international keynote speakers, student research symposium, and technological demonstrations.",
        category: "seminar",
        status: "published",
        startDate: inOneMonth,
        venue: "NCIT Main Auditorium, Balkumari",
        isOnline: false,
        coverImage: "/images/events/ncit-tech-summit-2026.svg",
        registrationOpen: true,
        createdBy: authorId,
      },
      {
        title: "IEEEXtreme 20.0 24-Hour Competitive Programming Bootcamp",
        slug: "ieeextreme-20-bootcamp",
        description:
          "<p>Prepare for the world-renowned IEEEXtreme virtual programming marathon! Our branch is conducting an intensive preparatory bootcamp covering dynamic programming, graph algorithms, time complexity optimization, and team strategies.</p>",
        shortDescription:
          "24-hour intensive coding bootcamp designed to prepare student squads for the annual global IEEEXtreme competition.",
        category: "competition",
        status: "published",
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
          "<p>Organized by the IEEE NCIT WIE Affinity Group, this symposium brings together prominent women leaders, software engineers, and researchers to share insights on overcoming career barriers and driving technological breakthroughs.</p>",
        shortDescription:
          "A day of empowerment, tech talks, panel discussions, and career mentorship led by inspiring women in STEM.",
        category: "workshop",
        status: "published",
        startDate: inThreeWeeks,
        venue: "Seminar Hall 2, NCIT Campus",
        isOnline: false,
        coverImage: "/images/events/wie-tech-leadership.svg",
        registrationOpen: true,
        createdBy: authorId,
      },
      {
        title: "Hands-on IoT & Embedded Systems Workshop with ESP32",
        slug: "iot-embedded-systems-workshop",
        description:
          "<p>Participants designed, built, and programmed wireless sensor nodes using ESP32 microcontrollers, MQTT telemetry, and cloud dashboards. Over 45 students successfully built IoT environmental monitors.</p>",
        shortDescription:
          "Practical three-day hardware bootcamp building connected sensor devices with telemetry streaming.",
        category: "workshop",
        status: "published",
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
          "<p>An exhilarating inter-college robotics tournament testing line-following precision, obstacle navigation, and autonomous path planning. NCIT teams competed against peers from across Region 10.</p>",
        shortDescription:
          "Inter-college robotics tournament featuring high-speed autonomous line-follower and maze solver rovers.",
        category: "competition",
        status: "published",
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
        title: "Introduction to Open Source, Git & IEEE Standards",
        slug: "git-open-source-ieee-standards",
        description:
          "<p>A foundational technical session breaking down IEEE 802 network architectures, Git version control best practices, and effective contributions to global open-source software repositories.</p>",
        shortDescription:
          "Hands-on workshop introducing GitHub collaboration, reproducible development workflows, and standard protocols.",
        category: "workshop",
        status: "published",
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
  console.log("Seeded 6 comprehensive events (3 upcoming, 3 completed with photo galleries)");

  // Reset & reseed technical posts
  await db.delete(schema.postTags);
  await db.delete(schema.posts);
  const seededPosts = await db
    .insert(schema.posts)
    .values([
      {
        title: "Navigating the Quantum Computing Frontier: A Student Perspective",
        slug: "quantum-computing-frontier",
        coverImage: "/images/blog/quantum-computing-frontier.svg",
        content: `
<h2>The Shift from Theoretical Physics to Real Qubits</h2>
<p>Quantum computing has officially transitioned from theoretical laboratory experiments into accessible developer environments. With tools like IBM Qiskit and Google Cirq, undergraduate students can now write and simulate quantum circuits directly from Python notebooks.</p>

<h3>Understanding Superposition & Entanglement</h3>
<p>Unlike classical bits that are constrained to deterministic states of 0 or 1, quantum bits (qubits) exploit quantum superposition. When combined with quantum entanglement, quantum algorithms can evaluate complex solution spaces exponentially faster for specific problems like integer factorization and molecular simulations.</p>

<blockquote>"Quantum computing will not replace classical computers—it will augment them for computational spaces where classical architectures face physical thermodynamic ceilings."</blockquote>

<h3>Getting Started with Open Tools</h3>
<ul>
  <li>Install Python and initialize Qiskit: <code>pip install qiskit</code></li>
  <li>Experiment with the Bell state circuit to observe entanglement principles.</li>
  <li>Read peer-reviewed quantum articles on the IEEE Xplore Digital Library.</li>
</ul>
        `,
        excerpt:
          "A student perspective on the practical reality of quantum computing, cloud simulators, and how undergraduates can start coding quantum circuits today.",
        status: "published",
        publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        authorId,
      },
      {
        title: "How We Prepared for IEEEXtreme 19.0 and Placed in Regional Top 3",
        slug: "ieeextreme-19-top-placement-journey",
        coverImage: "/images/blog/ieeextreme-podium-journey.svg",
        content: `
<h2>24 Hours of Continuous Code, Caffeine, and Algorithmic Grit</h2>
<p>IEEEXtreme is one of the most grueling competitive programming contests on earth. For 24 unbroken hours, student proctoring teams around the globe tackle mathematical, graph-theoretical, and dynamic programming challenges under intense time constraints.</p>

<h3>Team Strategy & Division of Work</h3>
<p>Our squad, NCITCoders, adopted a disciplined rotation protocol:</p>
<ol>
  <li><strong>First 6 Hours:</strong> Rapid triage of low-hanging problems to secure early milestone leaderboard points.</li>
  <li><strong>Middle 12 Hours:</strong> Deep mathematical modeling on medium and hard graph problems, rotating 45-minute rest breaks.</li>
  <li><strong>Final 6 Hours:</strong> Edge case testing, optimizing big-O asymptotic complexity, and submitting non-trivial solutions.</li>
</ol>

<h3>Key Takeaways for Future Competitors</h3>
<p>Clean code and modular testing setups in C++ and Python are essential. Most importantly, trust your teammates and avoid getting stuck on a single challenge for more than 40 minutes without switching perspective.</p>
        `,
        excerpt:
          "Behind the scenes of our 24-hour virtual programming marathon: the training routine, rotation tactics, and algorithmic breakthroughs that led NCIT to the regional podium.",
        status: "published",
        publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        authorId,
      },
      {
        title: "Building Resilient IoT Sensor Mesh Networks for Kathmandu Schools",
        slug: "iot-sensor-mesh-kathmandu-schools",
        coverImage: "/images/blog/iot-air-quality-mesh.svg",
        content: `
<h2>Humanitarian Engineering in Practice</h2>
<p>Funded by an IEEE SIGHT project grant, our student engineering team designed and deployed low-cost air quality telemetry nodes across secondary school classrooms in Lalitpur and Kathmandu.</p>

<h3>Hardware Architecture</h3>
<p>Each node utilizes an ESP32 microcontroller interfaced with optical particulate sensors (PM2.5 / PM10), temperature/humidity probes, and an OLED telemetry screen. By employing ESP-NOW mesh routing, sensor readings hop reliably between classrooms even during local Wi-Fi router dropouts.</p>

<h3>Data for Public Health Awareness</h3>
<p>The collected metrics stream to an open-source dashboard, empowering teachers and students to monitor classroom ventilation in real time. This exemplifies the IEEE motto: <em>Advancing Technology for Humanity</em>.</p>
        `,
        excerpt:
          "How IEEE NCIT student volunteers engineered a decentralized mesh network of environmental sensors to monitor air quality in local classrooms.",
        status: "published",
        publishedAt: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000),
        authorId,
      },
      {
        title: "Women in STEM: Fostering Equal Engineering Horizons at NCIT",
        slug: "women-in-stem-ncit-horizons",
        coverImage: "/images/blog/wie-stem-horizons.svg",
        content: `
<h2>Building Bridges for Women Technologists</h2>
<p>The IEEE Women in Engineering (WIE) Affinity Group at NCIT is dedicated to encouraging female students in software engineering, electrical engineering, and computing technologies.</p>

<h3>Mentorship & Career Bootcamps</h3>
<p>From resume review clinics to code-pairing workshops, WIE NCIT creates safe, supportive spaces where junior female students can build confidence, tackle challenging technical topics, and connect with successful female industry mentors.</p>

<p>Every woman who steps into an engineering classroom belongs there. Our mission is to make sure she has the community and resources to lead.</p>
        `,
        excerpt:
          "Reflections on the initiatives, mentorship pods, and networking sessions driven by the IEEE NCIT Women in Engineering Affinity Group.",
        status: "published",
        publishedAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
        authorId,
      },
      {
        title: "Demystifying IEEE Standards: Why 802.11 and 802.3 Matter in Modern Networks",
        slug: "demystifying-ieee-standards-networking",
        coverImage: "/images/blog/ieee-standards-networking.svg",
        content: `
<h2>The Invisible Protocols Powering the Modern Internet</h2>
<p>Every time you connect your phone to campus Wi-Fi or plug an Ethernet cable into an engineering workstation, you are relying on IEEE 802 standards crafted by thousands of engineers over decades.</p>

<h3>From IEEE 802.3 Ethernet to 802.11be Wi-Fi 7</h3>
<p>Without interoperable IEEE standards, hardware from different vendors could never communicate reliably. Understanding how standard bodies establish framing, collision avoidance, channel bonding, and frequency spectrum allocation is foundational for every networking and telecommunications engineer.</p>
        `,
        excerpt:
          "An engineering exploration into how IEEE 802 working groups standardize communication protocols from copper cables to gigabit wireless mesh.",
        status: "published",
        publishedAt: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000),
        authorId,
      },
    ])
    .onConflictDoNothing()
    .returning();

  console.log("Seeded 5 comprehensive technical articles");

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
      { menuId: footerMenu.id, label: "Membership", href: "/membership", displayOrder: 1 },
      { menuId: footerMenu.id, label: "Executive Team", href: "/team", displayOrder: 2 },
      { menuId: footerMenu.id, label: "Events & Workshops", href: "/events", displayOrder: 3 },
      { menuId: footerMenu.id, label: "Awards & Honors", href: "/achievements", displayOrder: 4 },
    ]);
  }

  // Homepage sections with rich announcements
  await db.insert(schema.homepageSections).values([
    {
      type: "hero",
      title: "Hero",
      enabled: true,
      displayOrder: 0,
      content: {
        headline: "Fostering Technical Innovation & Leadership",
        subheadline:
          "Welcome to the official IEEE Student Branch at Nepal College of Information Technology (STB98471, Region 10).",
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
          { label: "Active Members", value: "140+" },
          { label: "Events Organized", value: "48+" },
          { label: "Awards & Honors", value: "10+" },
          { label: "Years Active", value: "5+" },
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
          { text: "Membership Drive 2026 is live — register with STB98471!", link: "/membership" },
          { text: "Registration open for NCIT Tech Summit & Speaker Series 2026", link: "/events/ncit-tech-summit-2026" },
          { text: "NCITCoders rank in Regional Top 3 at IEEEXtreme 19.0", link: "/achievements" },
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
        body: "Unlock access to IEEE Xplore, global hackathons, research grants, and a worldwide professional alumni network.",
        cta: { label: "Membership Guide", href: "/membership" },
      },
    },
  ]);

  await db
    .insert(schema.siteSettings)
    .values([
      { key: "stat_members", value: "140+" },
      { key: "stat_events", value: "48+" },
      { key: "stat_awards", value: "10+" },
      { key: "stat_years", value: "5+" },
      { key: "contact_email", value: "ieee@ncit.edu.np" },
    ])
    .onConflictDoNothing();

  console.log("Database seeded successfully with all rich mock data!");
  await queryClient.end();
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
