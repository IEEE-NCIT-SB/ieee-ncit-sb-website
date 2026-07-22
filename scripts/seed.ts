import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../lib/db/schema";

// Ensure DATABASE_URL is read
const databaseUrl = process.env.DATABASE_URL || "postgresql://ieee_ncit:ieee_ncit_secret@localhost:5432/ieee_ncit";
const queryClient = postgres(databaseUrl);
const db = drizzle(queryClient, { schema });

async function seed() {
  console.log("Seeding database...");

  // 1. Insert Admin User
  const [adminUser] = await db
    .insert(schema.users)
    .values({
      id: "admin-user-id",
      email: "admin@ncit.edu.np",
      name: "Dr. Vance",
      role: "admin",
      isActive: true,
    })
    .onConflictDoNothing()
    .returning();

  // 2. Insert Officer User
  const [officerUser] = await db
    .insert(schema.users)
    .values({
      id: "officer-user-id",
      email: "chair@ncit.edu.np",
      name: "Aarav Sharma",
      role: "officer",
      isActive: true,
    })
    .onConflictDoNothing()
    .returning();

  const authorId = adminUser?.id || "admin-user-id";

  // 3. Insert Team Members (Faculty Advisor + Chairperson)
  await db.insert(schema.teamMembers).values([
    {
      userId: "admin-user-id",
      name: "Dr. Vance",
      role: "Faculty Advisor",
      bio: "Professor of Computer Engineering with over 15 years of technical research guidance at NCIT campus.",
      photo: "",
      email: "admin@ncit.edu.np",
      displayOrder: 0,
      isActive: true,
      academicYear: "2025-2026",
    },
    {
      userId: "officer-user-id",
      name: "Aarav Sharma",
      role: "Student Branch Chairperson",
      bio: "Final year Computer Engineering student. Specialized in IoT micro-mesh networks and system automation.",
      photo: "",
      email: "chair@ncit.edu.np",
      linkedin: "https://linkedin.com",
      github: "https://github.com",
      displayOrder: 1,
      isActive: true,
      academicYear: "2025-2026",
    },
  ]);

  // 4. Insert Events
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  await db.insert(schema.events).values([
    {
      title: "NCIT Tech Summit & Speaker Series 2026",
      slug: "ncit-tech-summit-2026",
      description: "Join us for an inspiring session featuring national and international speakers sharing insights on Artificial Intelligence, Quantum Computing, and standard engineering trends.",
      shortDescription: "Annual technical summit featuring key speakers on emerging technologies.",
      category: "seminar",
      status: "published",
      startDate: nextMonth,
      venue: "NCIT Seminar Hall, Balkumari",
      isOnline: false,
      registrationOpen: true,
      createdBy: authorId,
    },
  ]);

  // 5. Insert Blog Posts
  await db.insert(schema.posts).values([
    {
      title: "Navigating the Quantum Computing Frontier: A Student Perspective",
      slug: "quantum-computing-frontier",
      content: "Quantum computing has emerged from the confines of theoretical physics into a tangible reality that holds the key to solving complex algorithmic challenges. Undergraduate computer science students can begin learning using open-source tools like IBM Qiskit.",
      excerpt: "A student perspective on the future of quantum computing and how to start learning today.",
      status: "published",
      publishedAt: new Date(),
      authorId: authorId,
    },
  ]);

  console.log("Database seeded successfully!");
  await queryClient.end();
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
