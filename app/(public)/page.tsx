import Link from "next/link";
import { db } from "@/lib/db";
import { events, posts } from "@/lib/db/schema";
import { clubConfig } from "@/config/club.config";
import { eq, desc, gte, and } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const quickActions = [
  { title: "Events", href: "/events", description: "Explore upcoming and past events", icon: "📅" },
  { title: "Blog", href: "/blog", description: "Read articles and updates", icon: "📝" },
  { title: "Team", href: "/team", description: "Meet our team members", icon: "👥" },
  { title: "Gallery", href: "/gallery", description: "View event photos", icon: "🖼️" },
  { title: "Contact", href: "/contact", description: "Get in touch with us", icon: "📧" },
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
    <div>
      <section className="bg-gradient-to-br from-primary-500 to-primary-700 px-6 py-24 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-6xl">
            {clubConfig.name}
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-white/80">
            {clubConfig.seo.description}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/events">
              <Button size="lg" className="bg-white text-primary-500 hover:bg-gray-100">
                View Events
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="mb-8 text-2xl font-bold text-gray-900">Upcoming Events</h2>
        {upcomingEvents.length === 0 ? (
          <p className="text-gray-500">No upcoming events at the moment. Check back soon!</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {upcomingEvents.map((event) => (
              <Link key={event.id} href={`/events/${event.slug}`}>
                <Card className="h-full transition-shadow hover:shadow-lg">
                  {event.coverImage && (
                    <img src={event.coverImage} alt={event.title} className="h-48 w-full rounded-t-xl object-cover" />
                  )}
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle>{event.title}</CardTitle>
                      <Badge variant="info">{event.category}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-2 text-sm text-gray-500">
                      {new Date(event.startDate).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    <p className="text-sm text-gray-600">{event.shortDescription}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
        <div className="mt-8 text-center">
          <Link href="/events">
            <Button variant="outline">All Events &rarr;</Button>
          </Link>
        </div>
      </section>

      <section className="bg-gray-50 px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-2xl font-bold text-gray-900">Latest Blog Posts</h2>
          {recentPosts.length === 0 ? (
            <p className="text-gray-500">No posts published yet. Stay tuned!</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {recentPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <Card className="h-full transition-shadow hover:shadow-lg">
                    {post.coverImage && (
                      <img src={post.coverImage} alt={post.title} className="h-48 w-full rounded-t-xl object-cover" />
                    )}
                    <CardHeader>
                      <CardTitle>{post.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="mb-2 text-sm text-gray-500">
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })
                          : null}
                      </p>
                      <p className="text-sm text-gray-600">{post.excerpt}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
          <div className="mt-8 text-center">
            <Link href="/blog">
              <Button variant="outline">All Posts &rarr;</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="mb-8 text-center text-2xl font-bold text-gray-900">Quick Links</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href}>
              <Card className="h-full text-center transition-shadow hover:shadow-lg">
                <CardContent className="flex flex-col items-center gap-2 pt-6">
                  <span className="text-3xl">{action.icon}</span>
                  <CardTitle>{action.title}</CardTitle>
                  <p className="text-sm text-gray-500">{action.description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
