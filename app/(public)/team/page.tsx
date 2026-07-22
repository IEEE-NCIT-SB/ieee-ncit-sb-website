import type { Metadata } from "next";
import { db } from "@/lib/db";
import { teamMembers } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { Mail, Linkedin, Github, Twitter, GraduationCap, Calendar } from "lucide-react";
import { clubConfig } from "@/config/club.config";

export const metadata: Metadata = {
  title: "Executive Committee & Advisors",
  description: "Meet the student leadership team and advisors behind the IEEE NCIT Student Branch.",
};

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const members = await db
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.isActive, true))
    .orderBy(asc(teamMembers.displayOrder), asc(teamMembers.academicYear));

  // Faculty Advisor is handled separately (displayOrder: 0 or contains "advisor")
  const facultyAdvisor = members.find(
    (m) => m.displayOrder === 0 || m.role.toLowerCase().includes("advisor")
  );

  // Officers (excluding advisor)
  const officers = members.filter((m) => m.id !== facultyAdvisor?.id);

  // Group officers by academic year
  const groupedOfficers = officers.reduce<Record<string, typeof officers>>((acc, m) => {
    const year = m.academicYear;
    if (!acc[year]) acc[year] = [];
    acc[year].push(m);
    return acc;
  }, {});

  const years = Object.keys(groupedOfficers).sort().reverse();

  return (
    <div className="w-full bg-white pt-24 min-h-screen">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Block */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="font-display font-bold text-4xl text-ieee-navy">
              Executive Committee & Advisors
            </h1>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Meet the student leadership team, chapter chairs, and advisory boards driving our branch missions forward at {clubConfig.college.name}.
            </p>
          </div>

          {/* 1. FACULTY ADVISOR SPOTLIGHT */}
          {facultyAdvisor && (
            <div className="max-w-3xl mx-auto bg-slate-50 border border-slate-100 rounded-2xl p-6 sm:p-8 mb-16 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">
                {/* Photo */}
                <div className="relative w-32 h-32 flex-shrink-0 rounded-2xl overflow-hidden bg-slate-100 border border-white shadow-md">
                  {facultyAdvisor.photo ? (
                    <img
                      src={facultyAdvisor.photo}
                      alt={facultyAdvisor.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-ieee-blue/10 flex items-center justify-center text-3xl font-bold text-ieee-blue">
                      {facultyAdvisor.name.charAt(0)}
                    </div>
                  )}
                  <span className="absolute bottom-0 left-0 right-0 bg-ieee-navy text-white text-[8px] font-mono font-bold py-1 text-center uppercase tracking-wide">
                    FACULTY ADVISOR
                  </span>
                </div>

                {/* Bio & Links */}
                <div className="flex-1 text-center sm:text-left space-y-3.5">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center space-x-1 bg-blue-100 text-ieee-blue px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
                      <GraduationCap className="h-3.5 w-3.5" />
                      <span>Advisor Panel</span>
                    </div>
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-800">
                      {facultyAdvisor.name}
                    </h3>
                    <p className="text-sm font-semibold text-ieee-blue">
                      {facultyAdvisor.role}
                    </p>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    {facultyAdvisor.bio || "Providing continuous academic governance, research direction, and institutional liaison for the IEEE student branch community."}
                  </p>

                  {/* Contact Socials */}
                  <div className="flex items-center justify-center sm:justify-start space-x-3 pt-2">
                    {facultyAdvisor.email && (
                      <a
                        href={`mailto:${facultyAdvisor.email}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-ieee-blue bg-white hover:bg-blue-50 border border-slate-200 shadow-sm transition-colors"
                        title="Send Email"
                      >
                        <Mail className="h-4 w-4" />
                      </a>
                    )}
                    {facultyAdvisor.linkedin && (
                      <a
                        href={facultyAdvisor.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-ieee-blue bg-white hover:bg-blue-50 border border-slate-200 shadow-sm transition-colors"
                        title="LinkedIn Profile"
                      >
                        <Linkedin className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. OFFICERS LIST BY COMMITTEE TERM */}
          {years.length === 0 ? (
            <p className="py-12 text-center text-slate-500 bg-slate-50 border border-slate-100 rounded-2xl max-w-lg mx-auto shadow-sm">
              Team information coming soon. Stay tuned!
            </p>
          ) : (
            years.map((year) => (
              <div key={year} className="space-y-8 mb-16">
                <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
                  <Calendar className="h-5 w-5 text-ieee-blue" />
                  <h2 className="font-display font-bold text-xl text-slate-800">
                    Committee Term: {year}
                  </h2>
                </div>

                <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                  {groupedOfficers[year].map((member) => (
                    <div
                      key={member.id}
                      className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group relative"
                    >
                      {/* Photo */}
                      <div className="h-64 bg-slate-100 overflow-hidden relative">
                        {member.photo ? (
                          <img
                            src={member.photo}
                            alt={member.name}
                            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-ieee-blue/10 to-ieee-navy/10 flex items-center justify-center text-4xl font-extrabold text-ieee-blue/40">
                            {member.name.charAt(0)}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-900/10 to-transparent"></div>
                        
                        <span className="absolute bottom-3 left-3 bg-white/95 backdrop-blur text-ieee-navy text-[8px] font-bold px-2 py-0.5 rounded shadow">
                          OFFICER
                        </span>
                      </div>

                      {/* Details content */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          <h4 className="font-display font-bold text-base text-slate-800 line-clamp-1">
                            {member.name}
                          </h4>
                          <p className="text-xs font-semibold text-ieee-blue">
                            {member.role}
                          </p>
                          {member.bio && (
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed pt-1.5 border-t border-slate-50 mt-1.5">
                              {member.bio}
                            </p>
                          )}
                        </div>

                        {/* Social Buttons */}
                        <div className="flex items-center justify-between border-t border-slate-50 pt-3.5 mt-4">
                          <span className="text-[10px] text-slate-400 font-mono">STB-NCIT-{member.id}</span>
                          <div className="flex items-center space-x-2">
                            {member.email && (
                              <a
                                href={`mailto:${member.email}`}
                                className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-ieee-blue transition-colors border border-slate-100"
                                title="Email"
                              >
                                <Mail className="h-3.5 w-3.5" />
                              </a>
                            )}
                            {member.linkedin && (
                              <a
                                href={member.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-ieee-blue transition-colors border border-slate-100"
                                title="LinkedIn"
                              >
                                <Linkedin className="h-3.5 w-3.5" />
                              </a>
                            )}
                            {member.github && (
                              <a
                                href={member.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-ieee-blue transition-colors border border-slate-100"
                                title="GitHub"
                              >
                                <Github className="h-3.5 w-3.5" />
                              </a>
                            )}
                            {member.twitter && (
                              <a
                                href={member.twitter}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-ieee-blue transition-colors border border-slate-100"
                                title="Twitter / X"
                              >
                                <Twitter className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
