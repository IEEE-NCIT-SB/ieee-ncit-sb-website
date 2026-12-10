import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardActionButton, PageHeader, Panel, DataTable, EmptyState } from "@/components/dashboard";
import { deletePost } from "@/lib/actions/posts";
import { formatDate } from "@/lib/format";
import { FileText } from "lucide-react";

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
      <PageHeader
        title="Blog Posts"
        description="Draft and publish blog posts and announcements."
        actions={<Button href="/dashboard/posts/new">Create Post</Button>}
      />

      <Panel>
        {allPosts.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No posts yet"
            description="Create your first post to get started."
            action={<Button href="/dashboard/posts/new">Create Post</Button>}
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Author</th>
                <th>Created</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {allPosts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <Link
                      href={`/dashboard/posts/${post.id}`}
                      className="cursor-pointer text-ieee-blue hover:underline"
                    >
                      {post.title}
                    </Link>
                  </td>
                  <td>
                    <Badge
                      variant={
                        post.status === "published" ? "success" :
                        post.status === "draft" ? "warning" : "error"
                      }
                      className="capitalize"
                    >
                      {post.status}
                    </Badge>
                  </td>
                  <td>{post.author?.name}</td>
                  <td className="whitespace-nowrap">{formatDate(post.createdAt)}</td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button href={`/dashboard/posts/${post.id}`} variant="outline" size="sm">
                        Edit
                      </Button>
                      <DashboardActionButton
                        action={deletePost.bind(null, post.id)}
                        successTitle="Post deleted"
                        successMessage={`“${post.title}” has been removed.`}
                        errorMessage="The post could not be deleted. Refresh the page and try again."
                        confirmationMessage={`Delete “${post.title}”? This cannot be undone.`}
                        variant="danger"
                      >
                        Delete
                      </DashboardActionButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Panel>
    </div>
  );
}
