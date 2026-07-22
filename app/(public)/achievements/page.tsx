"use client";

import React, { useState } from "react";
import { Award, Calendar, ShieldCheck, Filter } from "lucide-react";

// Achievements data
const initialAchievements = [
  {
    id: "ac-1",
    title: "IEEE Regional Exemplary Student Branch Award",
    description: "Awarded by IEEE MGA for showing outstanding performance, member engagement, and consistent technical, professional, and community activities throughout the academic year.",
    date: "2025-11-20",
    category: "Branch Award",
    year: 2025
  },
  {
    id: "ac-2",
    title: "Top 3 Placement at IEEE Xtreme 19.0 (Section)",
    description: "Our core student coding team 'NCITCoders' secured the 3rd rank in our regional IEEE Section during the 24-hour virtual competitive programming marathon.",
    date: "2025-10-25",
    category: "Competition / Team Award",
    year: 2025
  },
  {
    id: "ac-3",
    title: "Richard E. Merwin Student Scholarship",
    description: "Our Computer Society Chapter Chairperson Aarav Sharma was awarded the prestigious Merwin Scholarship ($1000) by the IEEE Computer Society for leadership and academic excellence.",
    date: "2025-08-05",
    category: "Member Achievement",
    year: 2025
  },
  {
    id: "ac-4",
    title: "IEEE SIGHT Project Grant",
    description: "Secured a $1,500 project funding grant from IEEE SIGHT (Special Interest Group on Humanitarian Technology) for developing an affordable IoT air quality sensor mesh network for local schools.",
    date: "2024-05-14",
    category: "Branch Award",
    year: 2024
  }
];

export default function AchievementsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedYear, setSelectedYear] = useState<string>("All");

  const categories = ["All", "Branch Award", "Member Achievement", "Competition / Team Award"];
  const years = ["All", "2025", "2024"];

  const filteredAchievements = initialAchievements.filter((ach) => {
    if (selectedCategory !== "All" && ach.category !== selectedCategory) return false;
    if (selectedYear !== "All" && ach.year.toString() !== selectedYear) return false;
    return true;
  });

  const sortedAchievements = [...filteredAchievements].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="w-full bg-slate-50/50 pt-24 min-h-screen">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Block */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1 className="font-display font-bold text-4xl text-ieee-navy">
              Awards & Recognition
            </h1>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Reflecting our student branch's dedication to academic success, coding competitions, research achievements, and regional service.
            </p>
          </div>

          {/* Filter Toolbar */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm mb-12 flex flex-col sm:flex-row gap-4 justify-between items-center">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono">
              Filter accomplishments ({sortedAchievements.length})
            </span>

            <div className="flex flex-wrap gap-3 items-center justify-end w-full sm:w-auto">
              {/* Category Filter */}
              <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-500">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-white text-ieee-blue shadow-sm font-bold"
                        : "hover:text-slate-800"
                    }`}
                  >
                    {cat === "All" ? "All Types" : cat.split(" ")[0]}
                  </button>
                ))}
              </div>

              {/* Year Selector Dropdown */}
              <div className="relative">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-ieee-blue cursor-pointer appearance-none pr-8"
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
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                  <Filter className="h-3 w-3" />
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Layout */}
          {sortedAchievements.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-white border border-slate-100 rounded-2xl p-6 max-w-md mx-auto shadow-sm">
              <Award className="h-8 w-8 mx-auto text-slate-300 mb-2 animate-bounce" />
              <p className="text-xs">No awards listed for this filtered subset.</p>
            </div>
          ) : (
            <div className="relative border-l-2 border-slate-200/80 max-w-4xl mx-auto pl-6 sm:pl-10 space-y-12">
              {sortedAchievements.map((ach, idx) => (
                <div key={ach.id} className="relative group">
                  {/* Timeline Bullet */}
                  <div className="absolute -left-12 sm:-left-16 top-1 w-6 h-6 rounded-full bg-white border-2 border-ieee-blue flex items-center justify-center shadow-sm group-hover:bg-ieee-blue group-hover:scale-105 transition-all duration-300">
                    <div className="w-2 h-2 rounded-full bg-ieee-blue group-hover:bg-white"></div>
                  </div>

                  {/* Card Container */}
                  <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center space-x-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-100">
                            <Award className="h-3 w-3" />
                            <span>{ach.category}</span>
                          </span>

                          <span className="text-[10px] text-slate-400 font-medium font-mono flex items-center space-x-1">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>
                              {new Date(ach.date).toLocaleDateString("en-US", {
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          </span>
                        </div>

                        <h3 className="font-display font-bold text-lg text-slate-800 pt-1">
                          {ach.title}
                        </h3>
                      </div>

                      <span className="text-sm font-black font-display text-slate-300 sm:text-right font-mono">
                        #{idx + 1}
                      </span>
                    </div>

                    <p className="text-slate-600 text-sm leading-relaxed mt-3 whitespace-pre-line">
                      {ach.description}
                    </p>

                    <div className="border-t border-slate-50 pt-3.5 mt-4 flex items-center justify-between text-[11px] text-slate-400 font-semibold font-mono">
                      <span>IEEE STB • NCIT CAMPUS</span>
                      <span className="flex items-center space-x-1 text-emerald-600 uppercase">
                        <ShieldCheck className="h-4 w-4" />
                        <span>Verified Record</span>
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
