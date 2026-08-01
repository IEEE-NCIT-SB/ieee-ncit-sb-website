import { notFound } from "next/navigation";
import { getPage, savePage, deletePage } from "@/lib/actions/pages";
import { FormRichTextEditor } from "@/components/editor/form-rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditPagePage({ params }: Props) {
  const { id } = await params;
  const isNew = id === "new";
  const page = isNew ? null : await getPage(Number(id));
  if (!isNew && !page) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-ieee-navy">{isNew ? "New Page" : "Edit Page"}</h1>

      <form action={savePage} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        {!isNew && <input type="hidden" name="id" value={page!.id} />}

        <div>
          <label className="mb-1 block text-sm font-medium">Title</label>
          <Input name="title" defaultValue={page?.title ?? ""} required />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Slug</label>
          <Input name="slug" defaultValue={page?.slug ?? ""} placeholder="auto-from-title" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Excerpt</label>
          <Input name="excerpt" defaultValue={page?.excerpt ?? ""} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Content</label>
          <FormRichTextEditor name="content" defaultValue={page?.content ?? ""} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">SEO Title</label>
            <Input name="seoTitle" defaultValue={page?.seoTitle ?? ""} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Status</label>
            <select
              name="status"
              defaultValue={page?.status ?? "draft"}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">SEO Description</label>
          <textarea
            name="seoDescription"
            defaultValue={page?.seoDescription ?? ""}
            className="min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <Button type="submit">Save</Button>
      </form>

      {!isNew && (
        <form
          action={async () => {
            "use server";
            await deletePage(page!.id);
          }}
        >
          <Button type="submit" variant="danger">
            Delete Page
          </Button>
        </form>
      )}
    </div>
  );
}
