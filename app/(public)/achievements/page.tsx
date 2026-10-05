"use client";

import React, { useState } from "react";
import { Award, Calendar, ShieldCheck, Filter, Trophy, Sparkles } from "lucide-react";
import { clubConfig } from "@/config/club.config";

// Achievements data
const initialAchievements = [
  {
    id: "ac-1",
    title: "IEEE Regional Exemplary Student Branch Award",
    description:
      "Awarded by IEEE Member and Geographic Activities (MGA) for showing outstanding performance, high member engagement, and consistent technical, professional, and community initiatives throughout the academic year.",
    date: "2025-11-20",
    category: "Branch Award",
    year: 2025,
  },
  {
    id: "ac-2",
    title: "Top 3 Placement at IEEE Xtreme 19.0 (Nepal Section)",
    description:
      "Our student competitive programming team 'NCITCoders' secured the 3rd rank in the regional IEEE Section during the grueling 24-hour virtual programming marathon, competing against hundreds of university teams.",
    date: "2025-10-25",
    category: "Competition Award",
    year: 2025,
  },
  {
    id: "ac-3",
    title: "Richard E. Merwin Student Scholarship ($1,000 USD)",
    description:
      "Student Branch leadership was awarded the prestigious Merwin Scholarship by the IEEE Computer Society for exemplary leadership, academic excellence, and contributions to computer engineering education.",
    date: "2025-08-05",
    category: "Member Achievement",
    year: 2025,
  },
  {
    id: "ac-4",
    title: "Best Student Branch Website Award (IEEE Nepal Section)",
    description:
      "Recognized by the IEEE Nepal Section Congress for delivering high accessibility standards, real-time event registrations, technical publications, and institutional digital transparency.",
    date: "2025-06-15",
    category: "Branch Award",
    year: 2025,
  },
  {
    id: "ac-5",
    title: "IEEE SIGHT Humanitarian Project Grant ($1,500 USD)",
    description:
      "Secured project funding from IEEE SIGHT (Special Interest Group on Humanitarian Technology) for deploying an affordable IoT air quality sensor mesh network across local Kathmandu Valley schools.",
    date: "2024-05-14",
    category: "Branch Award",
    year: 2024,
  },
  {
    id: "ac-6",
    title: "Outstanding Student Branch Counselor Recognition",
    description:
      "Our Branch Counselor was commended by IEEE Region 10 SAC for continuous faculty mentorship, nurturing undergraduate research publications, and fostering IEEE student branch growth.",
    date: "2024-12-10",
    category: "Member Achievement",
    year: 2024,
  },
  {
    id: "ac-7",
    title: "IEEE Xtreme 18.0 Top 5 National Placement",
    description:
      "NCIT competitive algorithmic programming squads solved complex dynamic programming, graph theory, and cryptanalysis problems to secure a top 5 national position in Nepal.",
    date: "2024-10-28",
    category: "Competition Award",
    year: 2024,
  },
  {
    id: "ac-8",
    title: "IEEE Day Global Photo Contest Winner (Region 10)",
    description:
      "Student members won regional recognition in the annual worldwide IEEE Day photo contest celebrating community teamwork, ethical innovation, and campus engineering spirit.",
    date: "2023-10-06",
    category: "Branch Award",
    year: 2023,
  },
];

export default function AchievementsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedYear, setSelectedYear] = useState<string>("All");

  const categories = ["All", "Branch Award", "Member Achievement", "Competition Award"];
  const years = ["All", "2025", "2024", "2023"];

  const filteredAchievements = initialAchievements.filter((ach) => {
    if (selectedCategory !== "All" && ach.category !== selectedCategory) return false;
    if (selectedYear !== "All" && ach.year.toString() !== selectedYear) return false;
    return true;
  });

  const sortedAchievements = [...filteredAchievements].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="w-full bg-body min-h-screen">
      {/* 1. Header */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-surface py-20 sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 90% 30%, rgba(0,98,155,0.7) 0%, transparent 45%), linear-gradient(135deg, transparent 60%, rgba(0,181,226,0.3) 100%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-ieee-blue sm:text-sm">
              EXCELLENCE & RECOGNITION
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">
              Awards & Achievements
            </h1>
            <div className="mx-auto my-6 h-1 w-20 rounded bg-ieee-blue" />
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              Celebrating our student branch&apos;s dedication to academic success, global hackathons, research publications, and community engineering service.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Content & Filters */}
      <section className="border-b border-stone-200 bg-body py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Filter Toolbar */}
          <div className="mb-12 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-600">
              Showing {sortedAchievements.length} of {initialAchievements.length} honors
            </span>

            <div className="flex flex-wrap items-center gap-3">
              {/* Category Filter */}
              <div className="flex rounded-xl bg-stone-100 p-1 text-sm font-semibold">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 transition-all duration-200 ${
                      selectedCategory === cat
                        ? "bg-white text-ieee-navy shadow-sm font-bold"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Year Dropdown */}
              <div className="relative">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="cursor-pointer appearance-none rounded-xl border border-stone-200 bg-white px-4 py-2 pr-9 text-sm font-semibold text-stone-700 shadow-sm focus:border-ieee-blue focus:outline-none"
                >
                  <option value="All">All Years</option>
                  {years
                    .filter((y) => y !== "All")
                    .map((y) => (
                      <option key={y} value={y}>
                        Year: {y}
                      </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-stone-400">
                  <Filter className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Layout */}
          {sortedAchievements.length === 0 ? (
            <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-12 text-center text-slate-600 shadow-sm">
              <Trophy className="mx-auto mb-3 h-12 w-12 text-stone-300" />
              <h3 className="font-display text-xl font-bold text-ieee-navy">No Records Found</h3>
              <p className="mt-2 text-sm text-slate-600">
                No achievements match your currently selected filters.
              </p>
            </div>
          ) : (
            <div className="relative space-y-8 pl-6 border-l-2 border-stone-200 sm:pl-10">
              {sortedAchievements.map((ach, idx) => (
                <div key={ach.id} className="group relative">
                  {/* Timeline Node Bullet */}
                  <div className="absolute -left-[31px] sm:-left-[47px] top-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-ieee-blue bg-white shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-ieee-blue">
                    <div className="h-2 w-2 rounded-full bg-ieee-blue transition-colors group-hover:bg-white" />
                  </div>

                  {/* Card Container */}
                  <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm transition-all hover:border-ieee-blue/40 hover:shadow-md">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center space-x-1.5 rounded-md border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-ieee-blue">
                            <Award className="h-3.5 w-3.5" />
                            <span>{ach.category}</span>
                          </span>

                          <span className="flex items-center space-x-1.5 font-mono text-xs font-semibold text-slate-600">
                            <Calendar className="h-3.5 w-3.5 text-stone-400" />
                            <span>
                              {new Date(ach.date).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          </span>
                        </div>

                        <h3 className="font-display text-2xl font-bold text-ieee-navy pt-1">
                          {ach.title}
                        </h3>
                      </div>

                      <span className="font-mono text-lg font-black text-ieee-blue sm:text-right">
                        #{idx + 1}
                      </span>
                    </div>

                    <p className="mt-4 text-base leading-relaxed text-slate-600">
                      {ach.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4 font-mono text-xs font-semibold text-slate-600">
                      <span>{clubConfig.shortName} • STB98471</span>
                      <span className="flex items-center space-x-1.5 text-emerald-700 font-bold uppercase tracking-wider">
                        <ShieldCheck className="h-4 w-4" />
                        <span>Verified IEEE Record</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
