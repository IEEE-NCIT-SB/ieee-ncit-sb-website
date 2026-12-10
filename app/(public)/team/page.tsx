import type { Metadata } from "next";
import { db } from "@/lib/db";
import { teamBodies, teamMembers, teamRoles } from "@/lib/db/schema";
import { eq, asc, desc, sql, and } from "drizzle-orm";
import {
  Mail,
  Linkedin,
  Github,
  Twitter,
  Calendar,
  Award,
  Users,
  Briefcase,
} from "lucide-react";
import { resolveSite } from "@/lib/tenant/resolve";
import { getPagesContent } from "@/lib/site-content";
import { siteOverrides } from "@/site/overrides";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/marketing/page-intro";

const initialTeam = getPagesContent(resolveSite()).team;

export const metadata: Metadata = {
  title: initialTeam.metadata.title,
  description: initialTeam.metadata.description,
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
  const iconButtonClass =
    "inline-flex h-10 w-10 items-center justify-center rounded-lg border border-site-line bg-white text-site-muted transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan";

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-site-line bg-white shadow-2xs transition-[border-color,box-shadow] duration-150 hover:border-ieee-blue/40 hover:shadow-sm motion-reduce:transition-none">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-site-tint sm:aspect-[4/5]">
        {member.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={member.photo}
            alt={member.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-site-tint text-sm font-medium text-site-muted">
            Photo not provided
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-1.5">
          <h3 className="line-clamp-2 font-display text-lg font-bold text-site-ink break-words">
            {member.name}
          </h3>
          <p className="text-sm font-semibold text-site-brand">{member.role}</p>
          {member.bio ? (
            <p className="line-clamp-3 pt-1 text-sm leading-relaxed text-site-muted">
              {member.bio}
            </p>
          ) : null}
        </div>

        {member.email || member.linkedin || member.github || member.twitter ? (
        <div className="mt-5 flex justify-end border-t border-site-line pt-3.5">
          <div className="flex items-center gap-2">
            {member.email ? (
              <a
                href={`mailto:${member.email}`}
                className={iconButtonClass}
                title={`Email ${member.name}`}
                aria-label={`Email ${member.name}`}
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            {member.linkedin ? (
              <a
                href={member.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={iconButtonClass}
                title={`${member.name} on LinkedIn`}
                aria-label={`${member.name} on LinkedIn`}
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            {member.github ? (
              <a
                href={member.github}
                target="_blank"
                rel="noopener noreferrer"
                className={iconButtonClass}
                title={`${member.name} on GitHub`}
                aria-label={`${member.name} on GitHub`}
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
            {member.twitter ? (
              <a
                href={member.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className={iconButtonClass}
                title={`${member.name} on Twitter / X`}
                aria-label={`${member.name} on Twitter / X`}
              >
                <Twitter className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
        ) : null}
      </div>
    </article>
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

  const site = resolveSite();
  const teamContent = getPagesContent(site).team;
  const IntroComponent = siteOverrides.PageIntro ?? PageIntro;

  const hasCurrentSections =
    Boolean(facultyAdvisor) ||
    execBoard.length > 0 ||
    coordinators.length > 0 ||
    committeesAndMembers.length > 0;
  const isCompletelyEmpty = !hasCurrentSections && pastWithPeople.length === 0;

  return (
    <div className="min-h-screen w-full bg-white">
      <IntroComponent
        eyebrow={teamContent.intro.eyebrow}
        title={teamContent.intro.title}
        description={currentBody
          ? `Current student officers and faculty advisors for the ${currentBody.label} term.`
          : teamContent.intro.description}
      >
        {hasCurrentSections ? (
          <nav aria-label="Jump to a leadership section" className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <span className="text-sm font-semibold text-site-muted">Jump to</span>
            <div className="flex flex-wrap items-center gap-2">
              {facultyAdvisor ? (
                <a href="#faculty-advisor" className={ui.chip}>
                  <span>Branch Counselor</span>
                </a>
              ) : null}
              {execBoard.length > 0 ? (
                <a href="#executive-board" className={ui.chip}>
                  <span>Executive Board</span>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-ieee-blue">
                    {execBoard.length}
                  </span>
                </a>
              ) : null}
              {coordinators.length > 0 ? (
                <a href="#coordinators" className={ui.chip}>
                  <span>Coordinators</span>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-ieee-blue">
                    {coordinators.length}
                  </span>
                </a>
              ) : null}
              {committeesAndMembers.length > 0 ? (
                <a href="#committees" className={ui.chip}>
                  <span>Committees &amp; Members</span>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-ieee-blue">
                    {committeesAndMembers.length}
                  </span>
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}
      </IntroComponent>

      {/* 2. Main Content */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {isCompletelyEmpty ? (
            <div className="mx-auto max-w-3xl rounded-2xl border border-site-line bg-site-canvas p-7 shadow-2xs sm:p-10">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-start sm:gap-5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="space-y-3">
                  <h2 className="font-display text-xl font-bold text-site-ink sm:text-2xl">
                    Committee roster is being updated
                  </h2>
                  <p className="max-w-xl text-base leading-relaxed text-site-muted">
                    Profiles for the current {site.identity.shortName} executive committee and faculty counselor will appear here once published.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button href="/about" variant="primary" size="md">
                      About the branch
                    </Button>
                    <Button href="/contact" variant="outline" size="md">
                      Contact the branch
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
          {/* Faculty Advisor Spotlight */}
          {facultyAdvisor ? (
            <div
              id="faculty-advisor"
              className={cn(
                ui.interactiveCard,
                "mx-auto mb-14 max-w-3xl scroll-mt-24 bg-site-canvas p-5 shadow-xs sm:mb-16 sm:p-7 lg:scroll-mt-52",
              )}
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
                {facultyAdvisor.photo ? (
                  <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-site-tint sm:h-32 sm:w-32">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={facultyAdvisor.photo}
                      alt={facultyAdvisor.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="space-y-1">
                    <h2 className="font-display text-2xl font-bold text-site-ink sm:text-3xl">
                      {facultyAdvisor.name}
                    </h2>
                    <p className="text-base font-semibold text-site-brand">{facultyAdvisor.role}</p>
                  </div>
                  {facultyAdvisor.bio ? (
                    <p className="text-base leading-relaxed text-site-muted">{facultyAdvisor.bio}</p>
                  ) : null}
                  {facultyAdvisor.email || facultyAdvisor.linkedin ? (
                    <div className="flex items-center gap-2 pt-1">
                      {facultyAdvisor.email ? (
                        <a
                          href={`mailto:${facultyAdvisor.email}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-site-line bg-white text-site-muted transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                          title="Email Advisor"
                          aria-label="Email Advisor"
                        >
                          <Mail className="h-4 w-4" aria-hidden="true" />
                        </a>
                      ) : null}
                      {facultyAdvisor.linkedin ? (
                        <a
                          href={facultyAdvisor.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-site-line bg-white text-site-muted transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                          title="LinkedIn Profile"
                          aria-label="LinkedIn Profile"
                        >
                          <Linkedin className="h-4 w-4" aria-hidden="true" />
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
            <div id="executive-board" className="mb-20 scroll-mt-24 space-y-6 lg:scroll-mt-52">
              <div className="border-b border-site-line pb-4">
                <div className="flex items-center gap-2.5">
                  <Award aria-hidden="true" className="h-5 w-5 shrink-0 text-site-brand" />
                  <h2 className="font-display text-2xl font-bold text-site-ink">
                    Executive Board
                  </h2>
                </div>
                <p className="mt-1.5 text-sm text-site-muted">
                  Current officers responsible for the student branch.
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
            <div id="coordinators" className="mb-20 scroll-mt-24 space-y-6 lg:scroll-mt-52">
              <div className="border-b border-site-line pb-4">
                <div className="flex items-center gap-2.5">
                  <Briefcase aria-hidden="true" className="h-5 w-5 shrink-0 text-site-brand" />
                  <h2 className="font-display text-2xl font-bold text-site-ink">
                    Branch Coordinators &amp; Functional Leads
                  </h2>
                </div>
                <p className="mt-1.5 text-sm text-site-muted">
                  Students who coordinate branch activities and programs.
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
            <div id="committees" className="mb-20 scroll-mt-24 space-y-6 lg:scroll-mt-52">
              <div className="border-b border-site-line pb-4">
                <div className="flex items-center gap-2.5">
                  <Users aria-hidden="true" className="h-5 w-5 shrink-0 text-site-brand" />
                  <h2 className="font-display text-2xl font-bold text-site-ink">
                    Committees &amp; Executive Members
                  </h2>
                </div>
                <p className="mt-1.5 text-sm text-site-muted">
                  Members working with the branch committees.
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
            <div className="space-y-16 border-t border-site-line pt-16">
              <div className="text-center">
                <h2 className="font-display text-3xl font-bold text-ieee-navy">
                  Past Committees
                </h2>
                <p className="mt-2 text-base text-site-muted">
                  Previous executive committees and officers by academic year.
                </p>
              </div>
              {pastWithPeople.map(({ body, members }) => (
                <div key={body.id} id={`term-${body.slug}`} className="scroll-mt-24 space-y-6 lg:scroll-mt-52">
                  <div className="flex items-center space-x-3 border-b border-site-line pb-3">
                    <Calendar className="h-5 w-5 text-site-muted/70" />
                    <h3 className="font-display text-xl font-bold text-site-ink">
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
