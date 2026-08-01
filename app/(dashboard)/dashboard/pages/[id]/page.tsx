import { notFound } from "next/navigation";
import { getPage, savePage, deletePage } from "@/lib/actions/pages";
import { FormRichTextEditor } from "@/components/editor/form-rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, Panel } from "@/components/dashboard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const fieldLabel = "mb-1.5 block text-sm font-medium text-ieee-navy";
const fieldControl =
  "w-full cursor-pointer rounded-lg border border-[var(--dash-border)] bg-white px-3 py-2 text-sm transition-colors focus:cursor-text focus:border-ieee-cyan focus:outline-none focus:ring-1 focus:ring-ieee-cyan";
const selectControl =
  "w-full cursor-pointer rounded-lg border border-[var(--dash-border)] bg-white px-3 py-2 text-sm transition-colors focus:border-ieee-cyan focus:outline-none focus:ring-1 focus:ring-ieee-cyan";
const sectionTitle = "font-display text-base font-semibold text-ieee-navy";

export default async function EditPagePage({ params }: Props) {
  const { id } = await params;
  const isNew = id === "new";
  const page = isNew ? null : await getPage(Number(id));
  if (!isNew && !page) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={isNew ? "New Page" : "Edit Page"}
        description="Static content pages for the public site."
        actions={
          <Button href="/dashboard/pages" variant="outline">
            Back
          </Button>
        }
      />

      <form action={savePage} className="space-y-6">
        {!isNew && <input type="hidden" name="id" value={page!.id} />}

        <Panel padding="md">
          <div className="space-y-5">
            <h2 className={sectionTitle}>Content</h2>

            <div>
              <label className={fieldLabel}>Title</label>
              <Input name="title" defaultValue={page?.title ?? ""} required />
            </div>

            <div>
              <label className={fieldLabel}>Slug</label>
              <Input name="slug" defaultValue={page?.slug ?? ""} placeholder="auto-from-title" />
            </div>

            <div>
              <label className={fieldLabel}>Excerpt</label>
              <Input name="excerpt" defaultValue={page?.excerpt ?? ""} />
            </div>

            <div>
              <label className={fieldLabel}>Content</label>
              <FormRichTextEditor name="content" defaultValue={page?.content ?? ""} />
            </div>
          </div>
        </Panel>

        <Panel padding="md">
          <div className="space-y-5">
            <h2 className={sectionTitle}>SEO & status</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={fieldLabel}>SEO title</label>
                <Input name="seoTitle" defaultValue={page?.seoTitle ?? ""} />
              </div>
              <div>
                <label className={fieldLabel}>Status</label>
                <select
                  name="status"
                  defaultValue={page?.status ?? "draft"}
                  className={selectControl}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div>
              <label className={fieldLabel}>SEO description</label>
              <textarea
                name="seoDescription"
                defaultValue={page?.seoDescription ?? ""}
                className={`min-h-20 ${fieldControl}`}
              />
            </div>
          </div>
        </Panel>

        <div className="flex items-center justify-end gap-3">
          <Button href="/dashboard/pages" variant="outline">
            Cancel
          </Button>
          <Button type="submit">Save</Button>
        </div>
      </form>

      {!isNew && (
        <Panel padding="md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className={sectionTitle}>Danger zone</h2>
              <p className="mt-1 text-sm text-slate-500">Permanently remove this page.</p>
            </div>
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
          </div>
        </Panel>
      )}
    </div>
  );
}
