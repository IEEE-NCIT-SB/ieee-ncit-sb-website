import type { Metadata } from "next";
import { db } from "@/lib/db";
import { teamBodies, teamMembers, teamRoles } from "@/lib/db/schema";
import { eq, asc, desc, sql, and } from "drizzle-orm";
import {
  Mail,
  Linkedin,
  Github,
  Twitter,
  GraduationCap,
  Calendar,
  Award,
  Users,
  Briefcase,
  Sparkles,
} from "lucide-react";
import { clubConfig } from "@/config/club.config";

export const metadata: Metadata = {
  title: "Executive Committee & Leadership | IEEE NCIT Student Branch",
  description:
    "Meet the student officers, branch coordinators, and faculty advisors of the IEEE NCIT Student Branch (STB98471).",
};

export const dynamic = "force-dynamic";

type MemberCard = typeof teamMembers.$inferSelect & { isAdvisor: boolean };

async function membersForBody(bodyId: number): Promise<MemberCard[]> {
  const rows = await db
    .select({
      member: teamMembers,
      isAdvisor: teamRoles.isAdvisor,
    })
    .from(teamMembers)
    .leftJoin(teamRoles, eq(teamMembers.role, teamRoles.title))
    .where(and(eq(teamMembers.bodyId, bodyId), eq(teamMembers.isActive, true)))
    .orderBy(
      asc(sql`coalesce(${teamRoles.displayOrder}, ${teamMembers.displayOrder})`),
      asc(teamMembers.name),
    );

  return rows.map((r) => ({
    ...r.member,
    isAdvisor:
      r.isAdvisor === true || r.member.role.toLowerCase().includes("advisor"),
  }));
}

function getRoleTier(role: string): { label: string; badgeClass: string } {
  const r = role.toLowerCase();
  if (
    r === "chair" ||
    r === "vice chair" ||
    r === "secretary" ||
    r === "treasurer" ||
    r === "webmaster"
  ) {
    return {
      label: "Executive Board",
      badgeClass: "bg-brand-50 text-ieee-blue border-brand-200",
    };
  }
  if (r.includes("coordinator")) {
    return {
      label: "Coordinator",
      badgeClass: "bg-brand-50 text-brand-700 border-brand-200",
    };
  }
  if (r.includes("tech") || r.includes("research")) {
    return {
      label: "Committee",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  return {
    label: "Executive Member",
    badgeClass: "bg-slate-50 text-slate-700 border-slate-200",
  };
}

function OfficerCard({ member }: { member: MemberCard }) {
  const tier = getRoleTier(member.role);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-ieee-blue/40 hover:shadow-md">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-100">
        {member.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={member.photo}
            alt={member.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ieee-blue/10 via-brand-50 to-ieee-navy/10 font-display text-5xl font-black text-ieee-blue/40">
            {member.name.charAt(0)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent opacity-60" />
        <span
          className={`absolute bottom-3 left-3 rounded-md border px-2.5 py-1 text-xs font-bold uppercase tracking-wider shadow-xs backdrop-blur ${tier.badgeClass}`}
        >
          {tier.label}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-1.5">
          <h3 className="line-clamp-1 font-display text-lg font-bold text-ieee-navy transition-colors group-hover:text-ieee-blue">
            {member.name}
          </h3>
          <p className="text-sm font-semibold text-ieee-blue">{member.role}</p>
          {member.bio ? (
            <p className="line-clamp-3 pt-1 text-sm leading-relaxed text-slate-600">
              {member.bio}
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
          <span className="font-mono text-xs text-slate-500">STB-NCIT-{member.id}</span>
          <div className="flex items-center space-x-1.5">
            {member.email ? (
              <a
                href={`mailto:${member.email}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue"
                title={`Email ${member.name}`}
                aria-label={`Email ${member.name}`}
              >
                <Mail className="h-4 w-4" />
              </a>
            ) : null}
            {member.linkedin ? (
              <a
                href={member.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue"
                title={`${member.name} on LinkedIn`}
                aria-label={`${member.name} on LinkedIn`}
              >
                <Linkedin className="h-4 w-4" />
              </a>
            ) : null}
            {member.github ? (
              <a
                href={member.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue"
                title={`${member.name} on GitHub`}
                aria-label={`${member.name} on GitHub`}
              >
                <Github className="h-4 w-4" />
              </a>
            ) : null}
            {member.twitter ? (
              <a
                href={member.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue"
                title={`${member.name} on Twitter / X`}
                aria-label={`${member.name} on Twitter / X`}
              >
                <Twitter className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function TeamPage() {
  const bodies = await db
    .select()
    .from(teamBodies)
    .orderBy(desc(teamBodies.displayOrder), desc(teamBodies.label));

  const currentBody = bodies.find((b) => b.isCurrent) ?? bodies[0] ?? null;
  const pastBodies = bodies.filter((b) => b.id !== currentBody?.id);

  const currentMembers = currentBody ? await membersForBody(currentBody.id) : [];
  const facultyAdvisor = currentMembers.find((m) => m.isAdvisor);
  const officers = currentMembers.filter((m) => m.id !== facultyAdvisor?.id);

  // Group officers into clear institutional tiers
  const execBoard = officers.filter((m) => {
    const r = m.role.toLowerCase();
    return (
      r === "chair" ||
      r === "vice chair" ||
      r === "secretary" ||
      r === "treasurer" ||
      r === "webmaster"
    );
  });

  const coordinators = officers.filter((m) => {
    const r = m.role.toLowerCase();
    return r.includes("coordinator");
  });

  const committeesAndMembers = officers.filter((m) => {
    return (
      !execBoard.some((e) => e.id === m.id) &&
      !coordinators.some((c) => c.id === m.id)
    );
  });

  const pastSections = await Promise.all(
    pastBodies.map(async (body) => ({
      body,
      members: (await membersForBody(body.id)).filter((m) => !m.isAdvisor),
    })),
  );
  const pastWithPeople = pastSections.filter((s) => s.members.length > 0);

  return (
    <div className="min-h-screen w-full bg-white">
      {/* 1. Header Banner */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-surface py-20 sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 90% 30%, rgba(0,98,155,0.7) 0%, transparent 45%), linear-gradient(135deg, transparent 60%, rgba(0,181,226,0.3) 100%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-ieee-blue sm:text-sm">
            LEADERSHIP &amp; GOVERNANCE • STB98471
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">
            Executive Committee &amp; Leadership
          </h1>
          <div className="mx-auto my-6 h-1 w-20 rounded bg-ieee-blue" />
          <p className="mx-auto max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {currentBody
              ? `Student officers and academic mentors steering the IEEE NCIT Student Branch term ${currentBody.label} at ${clubConfig.college.fullName}.`
              : `Meet the student leadership team of the IEEE NCIT Student Branch at ${clubConfig.college.fullName}.`}
          </p>

          {/* Quick Jump Links */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
              Jump to:
            </span>
            {facultyAdvisor ? (
              <a
                href="#faculty-advisor"
                className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-ieee-blue hover:text-ieee-navy"
              >
                Branch Counselor
              </a>
            ) : null}
            {execBoard.length > 0 ? (
              <a
                href="#executive-board"
                className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-ieee-blue hover:text-ieee-navy"
              >
                Executive Board ({execBoard.length})
              </a>
            ) : null}
            {coordinators.length > 0 ? (
              <a
                href="#coordinators"
                className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-ieee-blue hover:text-ieee-navy"
              >
                Branch Coordinators ({coordinators.length})
              </a>
            ) : null}
            {committeesAndMembers.length > 0 ? (
              <a
                href="#committees"
                className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-ieee-blue hover:text-ieee-navy"
              >
                Committees &amp; Members ({committeesAndMembers.length})
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {/* 2. Main Content */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Faculty Advisor Spotlight */}
          {facultyAdvisor ? (
            <div
              id="faculty-advisor"
              className="mx-auto mb-20 max-w-3xl scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200/90 border-t-4 border-t-ieee-blue bg-white p-6 shadow-xs transition-shadow hover:shadow-md sm:p-8"
            >
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
                <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-2xl border-2 border-slate-100 bg-slate-100 shadow-sm sm:h-44 sm:w-44">
                  {facultyAdvisor.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={facultyAdvisor.photo}
                      alt={facultyAdvisor.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-ieee-blue/10 font-display text-4xl font-bold text-ieee-blue">
                      {facultyAdvisor.name.charAt(0)}
                    </div>
                  )}
                  <span className="absolute bottom-0 left-0 right-0 bg-brand-50 py-1 text-center font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                    Faculty Advisor
                  </span>
                </div>
                <div className="flex-1 space-y-3 text-center sm:text-left">
                  <div className="space-y-1">
                    <div className="inline-flex items-center space-x-1.5 rounded-md bg-brand-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-ieee-blue">
                      <GraduationCap className="h-4 w-4" />
                      <span>Academic Advisor &amp; Counselor</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                      {facultyAdvisor.name}
                    </h2>
                    <p className="text-base font-semibold text-ieee-blue">
                      {facultyAdvisor.role}
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                    {facultyAdvisor.bio ||
                      "Providing continuous academic governance, research direction, and institutional liaison for the IEEE student branch community."}
                  </p>
                  {facultyAdvisor.email || facultyAdvisor.linkedin ? (
                    <div className="flex items-center justify-center gap-2 pt-2 sm:justify-start">
                      {facultyAdvisor.email ? (
                        <a
                          href={`mailto:${facultyAdvisor.email}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue"
                          title="Email Advisor"
                          aria-label="Email Advisor"
                        >
                          <Mail className="h-4 w-4" />
                        </a>
                      ) : null}
                      {facultyAdvisor.linkedin ? (
                        <a
                          href={facultyAdvisor.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue"
                          title="LinkedIn Profile"
                          aria-label="LinkedIn Profile"
                        >
                          <Linkedin className="h-4 w-4" />
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {/* Section 1: Executive Board */}
          {execBoard.length > 0 && (
            <div id="executive-board" className="mb-20 scroll-mt-24 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                    <Award className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-ieee-navy">
                    Executive Board
                  </h2>
                </div>
                <p className="mt-1.5 text-sm text-slate-500">
                  Principal branch officers leading governance, administration, secretarial records, finances, and web platforms.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                {execBoard.map((member) => (
                  <OfficerCard key={member.id} member={member} />
                ))}
              </div>
            </div>
          )}

          {/* Section 2: Branch Coordinators */}
          {coordinators.length > 0 && (
            <div id="coordinators" className="mb-20 scroll-mt-24 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                    <Briefcase className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-ieee-navy">
                    Branch Coordinators &amp; Functional Leads
                  </h2>
                </div>
                <p className="mt-1.5 text-sm text-slate-500">
                  Leading specialized initiatives in technical development, academic research, event organization, and public relations.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {coordinators.map((member) => (
                  <OfficerCard key={member.id} member={member} />
                ))}
              </div>
            </div>
          )}

          {/* Section 3: Committees & Executive Members */}
          {committeesAndMembers.length > 0 && (
            <div id="committees" className="mb-20 scroll-mt-24 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Users className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-ieee-navy">
                    Committees &amp; Executive Members
                  </h2>
                </div>
                <p className="mt-1.5 text-sm text-slate-500">
                  Active student engineers driving hackathon infrastructure, research initiatives, and branch operations.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {committeesAndMembers.map((member) => (
                  <OfficerCard key={member.id} member={member} />
                ))}
              </div>
            </div>
          )}

          {/* Past Committees */}
          {pastWithPeople.length > 0 ? (
            <div className="space-y-16 border-t border-slate-100 pt-16">
              <div className="text-center">
                <h2 className="font-display text-3xl font-bold text-ieee-navy">
                  Past Committees
                </h2>
                <p className="mt-2 text-base text-slate-500">
                  Previous executive committees and officers by academic year.
                </p>
              </div>
              {pastWithPeople.map(({ body, members }) => (
                <div key={body.id} id={`term-${body.slug}`} className="scroll-mt-24 space-y-6">
                  <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
                    <Calendar className="h-5 w-5 text-slate-400" />
                    <h3 className="font-display text-xl font-bold text-slate-800">
                      Committee Term: {body.label}
                    </h3>
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {members.map((member) => (
                      <OfficerCard key={member.id} member={member} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
