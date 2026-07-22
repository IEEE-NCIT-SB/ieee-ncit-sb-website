import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { deletePost } from "@/lib/actions/posts";

export default async function PostsPage() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    redirect("/login");
  }

  const allPosts = await db.query.posts.findMany({
    orderBy: [desc(posts.createdAt)],
    with: { author: { columns: { name: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Blog Posts</h1>
        <Link href="/dashboard/posts/new">
          <Button>Create New Post</Button>
        </Link>
      </div>

      <Card padding="none">
        <CardContent>
          {allPosts.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-gray-500">No posts found. Create your first post!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 font-medium text-gray-600">Title</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Status</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Author</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Created</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {allPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <Link
                          href={`/dashboard/posts/${post.id}`}
                          className="font-medium text-primary-600 hover:underline"
                        >
                          {post.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <Badge
                          variant={
                            post.status === "published" ? "success" :
                            post.status === "draft" ? "warning" : "error"
                          }
                        >
                          {post.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{post.author?.name}</td>
                      <td className="px-6 py-4 text-gray-600">
                        {post.createdAt.toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/dashboard/posts/${post.id}`}>
                            <Button variant="outline" size="sm">Edit</Button>
                          </Link>
                          <form action={deletePost.bind(null, post.id)}>
                            <Button variant="danger" size="sm" type="submit">Delete</Button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
