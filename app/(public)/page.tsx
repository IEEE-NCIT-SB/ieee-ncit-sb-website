import Link from "next/link";
import { db } from "@/lib/db";
import { events, posts } from "@/lib/db/schema";
import { clubConfig } from "@/config/club.config";
import { eq, desc, gte, and } from "drizzle-orm";
import {
  Calendar,
  MapPin,
  ArrowRight,
  Award,
  Users,
  FileCode,
  CheckCircle,
  ChevronRight,
  Bell,
  BookOpen
} from "lucide-react";

export const dynamic = "force-dynamic";

const announcements = [
  { id: "1", text: "Welcome to the redesigned IEEE NCIT Student Branch portal!", link: "/about" },
  { id: "2", text: "Next Tech Seminar: AI & Engineering scheduled for August.", link: "/events" },
  { id: "3", text: "IEEE Student Membership Drive 2026 is now live. Apply today!", link: "/membership" },
];

export default async function HomePage() {
  const now = new Date();

  const [upcomingEvents, recentPosts] = await Promise.all([
    db
      .select()
      .from(events)
      .where(and(eq(events.status, "published"), gte(events.startDate, now)))
      .orderBy(events.startDate)
      .limit(3),
    db
      .select()
      .from(posts)
      .where(eq(posts.status, "published"))
      .orderBy(desc(posts.publishedAt))
      .limit(3),
  ]);

  return (
    <div className="w-full">
      {/* 1. HERO SECTION WITH TECH GRID BACKGROUND */}
      <section className="relative pt-32 pb-16 bg-gradient-to-b from-slate-50 via-blue-50/20 to-white overflow-hidden border-b border-slate-100">
        {/* Structural Tech Background grid */}
        <div className="absolute inset-0 z-0 opacity-40">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#00629B" strokeWidth="0.5" strokeOpacity="0.1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="lg:grid lg:grid-cols-12 lg:gap-12 items-center">
            {/* Left Block */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center space-x-2 bg-blue-50 text-ieee-blue px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider font-display border border-blue-100">
                <Award className="h-3.5 w-3.5 text-ieee-blue" />
                <span>Official Student Branch</span>
              </div>

              <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl text-ieee-navy leading-tight tracking-tight">
                Fostering Technical Innovation & Leadership
              </h1>

              <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
                Welcome to the IEEE Student Branch at Nepal College of Information Technology. We empower students with practical technical workshops, hackathons, professional networking, and global research standards.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  href="/membership"
                  className="px-6 py-3 bg-ieee-blue text-white rounded-lg font-semibold hover:bg-ieee-navy transition-all duration-300 shadow-md flex items-center space-x-2 cursor-pointer"
                >
                  <span>Join Student Branch</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/events"
                  className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-colors shadow-sm flex items-center space-x-2"
                >
                  <span>Explore Events</span>
                </Link>
              </div>
            </div>

            {/* Right Block - Mini Interactive Portal */}
            <div className="hidden lg:block lg:col-span-5 relative">
              <div className="bg-white/90 backdrop-blur border border-slate-100 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <span className="font-display font-bold text-lg text-ieee-navy flex items-center space-x-2">
                    <Bell className="h-5 w-5 text-ieee-gold" />
                    <span>Key Information</span>
                  </span>
                  <span className="text-xs text-slate-400 font-mono">IEEE Region 10</span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="bg-blue-50 text-ieee-blue p-2 rounded-lg mt-0.5">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-800">Branch Code</h4>
                      <p className="text-xs text-slate-500 font-mono">STB98471 (Active)</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="bg-amber-50 text-amber-600 p-2 rounded-lg mt-0.5">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-800">Affiliation</h4>
                      <p className="text-xs text-slate-500">IEEE Computer Society, PES & WIE Chapters</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="bg-emerald-50 text-emerald-600 p-2 rounded-lg mt-0.5">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-slate-800">Next Activity</h4>
                      <p className="text-xs text-slate-500">NCIT Tech Summit & Speaker Series</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-ieee-blue to-ieee-navy text-white rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <h5 className="font-display font-bold text-xs">ESTABLISHED GLOBALLY</h5>
                    <p className="text-[10px] text-blue-200">Official Standards Org</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold font-display">1884</p>
                    <p className="text-[9px] text-blue-200">Worldwide network</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Counters Banner */}
          <div className="mt-16 bg-white border border-slate-100 rounded-2xl shadow-lg p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-slate-100">
            <div className="pt-0 flex flex-col items-center justify-center">
              <Users className="h-7 w-7 text-ieee-blue mb-2 animate-pulse" />
              <div className="text-3xl sm:text-4xl font-bold text-slate-900 font-display">120+</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Active Members</p>
            </div>
            <div className="pt-4 md:pt-0 flex flex-col items-center justify-center">
              <Calendar className="h-7 w-7 text-ieee-cyan mb-2" />
              <div className="text-3xl sm:text-4xl font-bold text-slate-900 font-display">45+</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Events Organized</p>
            </div>
            <div className="pt-4 md:pt-0 flex flex-col items-center justify-center">
              <Award className="h-7 w-7 text-ieee-gold mb-2" />
              <div className="text-3xl sm:text-4xl font-bold text-slate-900 font-display">8+</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Awards & Grants</p>
            </div>
            <div className="pt-4 md:pt-0 flex flex-col items-center justify-center">
              <FileCode className="h-7 w-7 text-emerald-600 mb-2" />
              <div className="text-3xl sm:text-4xl font-bold text-slate-900 font-display">4+</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Years Active</p>
            </div>
          </div>
        </div>

        {/* Announcement Ticker */}
        {announcements.length > 0 && (
          <div className="bg-white text-slate-800 py-3 mt-12 border-y border-slate-100 overflow-hidden relative shadow-sm">
            <div className="absolute left-0 top-0 bottom-0 px-4 bg-ieee-blue text-white flex items-center z-20 font-bold font-display text-xs tracking-wider uppercase border-r border-blue-500 shadow-md">
              📢 Announcements
            </div>
            <div className="absolute left-[138px] top-0 bottom-0 w-16 bg-gradient-to-r from-white via-white/80 to-transparent z-20 pointer-events-none hidden sm:block" />
            <div className="flex w-full whitespace-nowrap pl-40 relative">
              <div className="animate-ticker flex space-x-12 items-center">
                {announcements.map((ann, idx) => (
                  <div key={ann.id + "-" + idx} className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                    <span>{ann.text}</span>
                    {ann.link && (
                      <Link href={ann.link} className="text-ieee-blue hover:text-ieee-navy hover:underline inline-flex items-center space-x-1 font-bold text-xs bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                        <span>View</span>
                        <ChevronRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                ))}
                {/* Duplicate list for loop */}
                {announcements.map((ann, idx) => (
                  <div key={ann.id + "-dup-" + idx} className="flex items-center space-x-2 text-sm font-semibold text-slate-700">
                    <span>{ann.text}</span>
                    {ann.link && (
                      <Link href={ann.link} className="text-ieee-blue hover:text-ieee-navy hover:underline inline-flex items-center space-x-1 font-bold text-xs bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                        <span>View</span>
                        <ChevronRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. UPCOMING EVENTS SECTION */}
      <section className="py-20 bg-slate-50/50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-ieee-navy">
              Upcoming Events & Activities
            </h2>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Participate in upcoming workshops, technical competitions, and speaker seminars.
            </p>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center text-slate-400 max-w-lg mx-auto shadow-sm">
              <Calendar className="h-10 w-10 mx-auto text-slate-300 mb-4" />
              <h3 className="font-display font-semibold text-slate-700 text-lg mb-1">No Upcoming Events</h3>
              <p className="text-xs text-slate-400">We are currently planning our next activities. Check back soon!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group h-full"
                >
                  <div className="relative h-48 bg-slate-100 overflow-hidden">
                    {event.coverImage ? (
                      <img
                        src={event.coverImage}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-ieee-blue to-ieee-navy flex items-center justify-center">
                        <Calendar className="h-12 w-12 text-white/50" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 bg-ieee-blue text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      {event.category}
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-ieee-blue tracking-widest uppercase font-mono">
                        IEEE NCIT • UPCOMING
                      </p>
                      <h3 className="font-display font-bold text-lg text-slate-800 line-clamp-2 leading-snug group-hover:text-ieee-blue transition-colors">
                        <Link href={`/events/${event.slug}`}>{event.title}</Link>
                      </h3>

                      <div className="flex flex-col space-y-1 text-xs text-slate-500 pt-1">
                        <span className="flex items-center space-x-2">
                          <Calendar className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                          <span className="font-medium text-slate-600">
                            {new Date(event.startDate).toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </span>
                        <span className="flex items-center space-x-2">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate">{event.venue || (event.isOnline ? "Online" : "TBD")}</span>
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 pt-2">
                        {event.shortDescription || event.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                      <Link
                        href={`/events/${event.slug}`}
                        className="text-slate-500 hover:text-ieee-blue inline-flex items-center space-x-1.5 font-bold cursor-pointer"
                      >
                        <span>Details</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>

                      {event.registrationOpen && (
                        <Link
                          href={`/events/${event.slug}`}
                          className="bg-ieee-blue text-white px-3.5 py-2 rounded-lg font-bold hover:bg-ieee-navy transition-colors inline-flex items-center space-x-1"
                        >
                          <span>Register</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              href="/events"
              className="inline-flex items-center space-x-2 px-6 py-2.5 border border-slate-200 hover:border-ieee-blue hover:text-ieee-blue font-semibold text-slate-700 text-sm rounded-lg transition-colors bg-white shadow-sm"
            >
              <span>View All Events</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. LATEST BLOG POSTS SECTION */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-ieee-navy">
              Latest from the Blog
            </h2>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Keep up with recent technical writing, tutorials, and project updates from our members.
            </p>
          </div>

          {recentPosts.length === 0 ? (
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-12 text-center text-slate-400 max-w-lg mx-auto">
              <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-4" />
              <h3 className="font-display font-semibold text-slate-700 text-lg mb-1">No Posts Available</h3>
              <p className="text-xs text-slate-400">Our authors are busy writing. Check back soon for new articles!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group h-full"
                >
                  <div className="relative h-48 bg-slate-100 overflow-hidden">
                    {post.coverImage ? (
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-ieee-blue/90 to-ieee-navy flex items-center justify-center">
                        <BookOpen className="h-12 w-12 text-white/50" />
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-ieee-blue tracking-widest uppercase font-mono">
                        TECHNICAL PUBLICATION
                      </p>
                      <h3 className="font-display font-bold text-lg text-slate-800 line-clamp-2 leading-snug group-hover:text-ieee-blue transition-colors">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>
                      {post.publishedAt && (
                        <p className="text-xs text-slate-400 font-medium">
                          {new Date(post.publishedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      )}
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 pt-2">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="text-ieee-blue hover:text-ieee-navy inline-flex items-center space-x-1 font-bold"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center space-x-2 px-6 py-2.5 border border-slate-200 hover:border-ieee-blue hover:text-ieee-blue font-semibold text-slate-700 text-sm rounded-lg transition-colors bg-white shadow-sm"
            >
              <span>Browse All Articles</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
