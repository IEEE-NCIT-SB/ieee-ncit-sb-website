import type { Metadata } from "next";
import { db } from "@/lib/db";
import { teamBodies, teamMembers, teamRoles } from "@/lib/db/schema";
import { eq, asc, desc, sql, and } from "drizzle-orm";
import { Mail, Linkedin, Github, Twitter, GraduationCap, Calendar } from "lucide-react";
import { clubConfig } from "@/config/club.config";

export const metadata: Metadata = {
  title: "Executive Committee & Advisors",
  description: "Meet the student leadership team and advisors behind the IEEE NCIT Student Branch.",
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

function OfficerCard({ member }: { member: MemberCard }) {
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
        <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-ieee-navy shadow-xs backdrop-blur">
          Officer
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-1.5">
          <h4 className="line-clamp-1 font-display text-lg font-bold text-ieee-navy transition-colors group-hover:text-ieee-blue">
            {member.name}
          </h4>
          <p className="text-sm font-semibold text-ieee-blue">{member.role}</p>
          {member.bio ? (
            <p className="line-clamp-3 pt-1 text-sm leading-relaxed text-slate-600">
              {member.bio}
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
          <span className="font-mono text-xs text-slate-400">STB-NCIT-{member.id}</span>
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

  const currentBody =
    bodies.find((b) => b.isCurrent) ?? bodies[0] ?? null;
  const pastBodies = bodies.filter((b) => b.id !== currentBody?.id);

  const currentMembers = currentBody ? await membersForBody(currentBody.id) : [];
  const facultyAdvisor = currentMembers.find((m) => m.isAdvisor);
  const officers = currentMembers.filter((m) => m.id !== facultyAdvisor?.id);

  const pastSections = await Promise.all(
    pastBodies.map(async (body) => ({
      body,
      members: (await membersForBody(body.id)).filter((m) => !m.isAdvisor),
    })),
  );
  const pastWithPeople = pastSections.filter((s) => s.members.length > 0);

  return (
    <div className="min-h-screen w-full bg-white">
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <h1 className="font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl">
              {facultyAdvisor ? "Executive Committee & Advisors" : "Team Members"}
            </h1>
            <div className="mx-auto my-4 h-1.5 w-16 rounded-full bg-ieee-blue" />
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              {currentBody
                ? `Committee term ${currentBody.label} at ${clubConfig.college.name}.`
                : `Meet the student leadership team of the IEEE NCIT Student Branch at ${clubConfig.college.name}.`}
            </p>

            {pastWithPeople.length > 0 ? (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Jump to term:
                </span>
                {currentBody ? (
                  <a
                    href="#current-term"
                    className="rounded-full border border-ieee-blue bg-brand-50 px-4 py-1.5 text-xs font-bold text-ieee-blue transition-colors hover:bg-brand-100"
                  >
                    {currentBody.label} (Current)
                  </a>
                ) : null}
                {pastWithPeople.map(({ body, members }) => (
                  <a
                    key={body.id}
                    href={`#term-${body.slug}`}
                    className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-ieee-blue hover:text-ieee-navy"
                  >
                    {body.label} ({members.length})
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {facultyAdvisor ? (
            <div className="mx-auto mb-20 max-w-3xl overflow-hidden rounded-2xl border border-slate-200/90 border-t-4 border-t-ieee-blue bg-white p-6 shadow-xs transition-shadow hover:shadow-md sm:p-8">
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
                  <span className="absolute bottom-0 left-0 right-0 bg-brand-50 py-1 text-center font-mono text-[10px] font-bold uppercase tracking-wider text-ieee-blue">
                    Faculty Advisor
                  </span>
                </div>
                <div className="flex-1 space-y-3 text-center sm:text-left">
                  <div className="space-y-1">
                    <div className="inline-flex items-center space-x-1.5 rounded-md bg-brand-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-ieee-blue">
                      <GraduationCap className="h-4 w-4" />
                      <span>Academic Advisor</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                      {facultyAdvisor.name}
                    </h3>
                    <p className="text-base font-semibold text-ieee-blue">{facultyAdvisor.role}</p>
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

          {officers.length === 0 && !facultyAdvisor ? (
            <p className="mx-auto max-w-lg rounded-2xl border border-slate-100 bg-slate-50 py-12 text-center text-slate-500 shadow-xs">
              Team information coming soon. Stay tuned!
            </p>
          ) : officers.length > 0 ? (
            <div id="current-term" className="mb-20 scroll-mt-24 space-y-8">
              <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
                <Calendar className="h-5 w-5 text-ieee-blue" />
                <h2 className="font-display text-2xl font-bold text-ieee-navy">
                  Current Committee
                  {currentBody ? `: ${currentBody.label}` : ""}
                </h2>
              </div>
              <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {officers.map((member) => (
                  <OfficerCard key={member.id} member={member} />
                ))}
              </div>
            </div>
          ) : null}

          {pastWithPeople.length > 0 ? (
            <div className="space-y-16 border-t border-slate-100 pt-16">
              <div className="text-center">
                <h2 className="font-display text-3xl font-bold text-ieee-navy">Past Committees</h2>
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
