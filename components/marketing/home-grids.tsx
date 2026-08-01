"use client";

import Link from "next/link";
import { Calendar, MapPin, ArrowRight, BookOpen } from "lucide-react";
import { Reveal, Stagger, StaggerItem, HoverLift, ImageReveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { clubConfig } from "@/config/club.config";

type EventCard = {
  id: number;
  title: string;
  slug: string;
  category: string;
  startDate: string | Date;
  venue: string | null;
  isOnline: boolean;
  coverImage: string | null;
  registrationOpen: boolean;
};

type PostCard = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
};

export function HomeEventsGrid({
  events,
  title,
}: {
  events: EventCard[];
  title: string;
}) {
  return (
    <Reveal>
      <section className="border-b border-stone-200 bg-muted/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h2 className="font-display text-3xl font-bold text-ieee-navy sm:text-4xl">{title}</h2>
            <div className="mx-auto my-4 h-1 w-16 rounded bg-ieee-blue" />
          </div>

          {events.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-surface p-12 text-center shadow-sm">
              <Calendar className="mx-auto mb-4 h-10 w-10 text-stone-300" />
              <h3 className="font-display text-lg font-semibold text-primary">No Upcoming Events</h3>
            </div>
          ) : (
            <Stagger className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <StaggerItem key={event.id}>
                  <HoverLift className="h-full">
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-card shadow-sm">
                      <div className="relative h-48 overflow-hidden bg-muted">
                        {event.coverImage ? (
                          <ImageReveal className="h-full w-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={event.coverImage} alt={event.title} className="h-full w-full object-cover" />
                          </ImageReveal>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-brand-50">
                            <Calendar className="h-12 w-12 text-ieee-blue/40" />
                          </div>
                        )}
                        <span className="absolute left-3 top-3">
                          <Badge variant="info">{event.category}</Badge>
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div className="space-y-3">
                          <h3 className="font-display text-lg font-bold leading-snug text-primary transition group-hover:text-ieee-blue">
                            <Link href={`/events/${event.slug}`}>{event.title}</Link>
                          </h3>
                          <div className="space-y-1 text-xs text-secondary">
                            <span className="flex items-center gap-2">
                              <Calendar className="h-3.5 w-3.5" />
                              {new Date(event.startDate).toLocaleDateString("en-US", {
                                weekday: "short",
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                            <span className="flex items-center gap-2">
                              <MapPin className="h-3.5 w-3.5" />
                              {event.venue || (event.isOnline ? "Online" : "TBD")}
                            </span>
                          </div>
                        </div>
                        <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4 text-xs">
                          <Link href={`/events/${event.slug}`} className="font-bold text-secondary hover:text-ieee-blue">
                            Details
                          </Link>
                          {event.registrationOpen && clubConfig.features.enableEventRegistration && (
                            <Button href={`/events/${event.slug}/register`} size="sm">
                              Register
                            </Button>
                          )}
                        </div>
                      </div>
                    </article>
                  </HoverLift>
                </StaggerItem>
              ))}
            </Stagger>
          )}

          <div className="mt-12 text-center">
            <Button href="/events" variant="outline">
              View All Events
            </Button>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

export function HomePostsGrid({ posts, title }: { posts: PostCard[]; title: string }) {
  return (
    <Reveal>
      <section className="bg-surface py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h2 className="font-display text-3xl font-bold text-ieee-navy sm:text-4xl">{title}</h2>
            <div className="mx-auto my-4 h-1 w-16 rounded bg-ieee-blue" />
          </div>

          {posts.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-muted p-12 text-center">
              <BookOpen className="mx-auto mb-4 h-10 w-10 text-stone-300" />
              <h3 className="font-display text-lg font-semibold text-primary">No Posts Available</h3>
            </div>
          ) : (
            <Stagger className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <StaggerItem key={post.id}>
                  <HoverLift className="h-full">
                    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-card shadow-sm">
                      <div className="relative h-48 overflow-hidden bg-muted">
                        {post.coverImage ? (
                          <ImageReveal className="h-full w-full">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={post.coverImage} alt={post.title} className="h-full w-full object-cover" />
                          </ImageReveal>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-brand-50">
                            <BookOpen className="h-12 w-12 text-ieee-blue/40" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div className="space-y-3">
                          <h3 className="font-display text-lg font-bold leading-snug text-primary transition group-hover:text-ieee-blue">
                            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                          </h3>
                          <p className="line-clamp-3 text-xs leading-relaxed text-secondary">{post.excerpt}</p>
                        </div>
                        <Link
                          href={`/blog/${post.slug}`}
                          className="mt-6 inline-flex items-center gap-1 border-t border-stone-100 pt-4 text-xs font-bold text-ieee-blue hover:text-ieee-navy"
                        >
                          Read Article <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </article>
                  </HoverLift>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </section>
    </Reveal>
  );
}
