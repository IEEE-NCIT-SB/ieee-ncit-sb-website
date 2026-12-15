import { listMedia, uploadMedia, deleteMedia } from "@/lib/actions/media";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DashboardActionButton, DashboardActionForm, DashboardSubmitButton, PageHeader, Panel, EmptyState } from "@/components/dashboard";
import { CopyMediaLink } from "@/components/dashboard/copy-media-link";
import { ui } from "@/lib/design";

export const dynamic = "force-dynamic";

const { fieldLabel, sectionTitle } = ui;

/** Drop synced “ — image-1.jpg” suffixes; never show raw storage keys. */
function mediaTitle(alt: string | null | undefined): string | null {
  if (!alt?.trim()) return null;
  const cleaned = alt
    .replace(/\s+[—–-]\s*[\w .-]*\.(jpe?g|png|gif|webp|avif|svg)$/i, "")
    .trim();
  return cleaned || null;
}

function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dayLabel(date: Date): string {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (dayKey(date) === dayKey(today)) return "Today";
  if (dayKey(date) === dayKey(yesterday)) return "Yesterday";

  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default async function MediaLibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const items = await listMedia(q);

  const groups: { key: string; label: string; items: typeof items }[] = [];
  for (const item of items) {
    const created = item.createdAt instanceof Date ? item.createdAt : new Date(item.createdAt);
    const key = dayKey(created);
    const last = groups[groups.length - 1];
    if (last?.key === key) {
      last.items.push(item);
    } else {
      groups.push({ key, label: dayLabel(created), items: [item] });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media Library"
        description="Upload and manage images stored in RustFS."
      />

      <Panel padding="md">
        <DashboardActionForm
          action={uploadMedia}
          successTitle="Images uploaded"
          successMessage="The images are now available in your library."
          errorMessage="Some images could not be uploaded. Check the files and try again."
          className="space-y-6"
        >
          <h2 className={sectionTitle}>Upload images</h2>
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[200px] flex-1">
              <label className={fieldLabel}>Files (select several)</label>
              <Input type="file" name="file" accept="image/*" multiple required />
            </div>
            <div className="min-w-[160px] flex-1">
              <label className={fieldLabel}>Alt text</label>
              <Input name="alt" placeholder="Describe the image" />
            </div>
            <div className="min-w-[120px] w-40">
              <label className={fieldLabel}>Folder</label>
              <Input name="folder" defaultValue="general" />
            </div>
            <DashboardSubmitButton pendingLabel="Uploading…">Upload</DashboardSubmitButton>
          </div>
        </DashboardActionForm>
      </Panel>

      <Panel padding="md">
        <form className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <label className={fieldLabel}>Search</label>
            <Input name="q" defaultValue={q ?? ""} placeholder="Search media..." />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      </Panel>

      {items.length === 0 ? (
        <Panel>
          <EmptyState
            title="No media yet"
            description="Upload your first image to start building the library."
          />
        </Panel>
      ) : (
        <div className="space-y-10">
          {groups.map((group) => (
            <section key={group.key} className="space-y-4">
              <div className="flex items-baseline gap-3 border-b border-dash-border pb-2">
                <h2 className="font-display text-lg font-semibold text-ieee-navy">
                  {group.label}
                </h2>
                <p className="text-sm text-site-muted">
                  {group.items.length} {group.items.length === 1 ? "image" : "images"}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {group.items.map((item) => {
                  const title = mediaTitle(item.alt);
                  return (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-xl border border-dash-border bg-white transition-colors duration-150 hover:border-ieee-blue"
                    >
                      <div className="aspect-video bg-dash-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.thumbnail || item.url}
                          alt={title || "Media"}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="space-y-3 p-3">
                        {title ? (
                          <p className="line-clamp-2 text-sm font-medium text-ieee-navy">
                            {title}
                          </p>
                        ) : null}
                        <div className="flex flex-wrap items-center gap-2">
                          <CopyMediaLink url={item.url} />
                          <DashboardActionButton
                            action={deleteMedia.bind(null, item.id)}
                            successTitle="Image deleted"
                            successMessage="The image has been removed from your library."
                            errorMessage="The image could not be deleted. Refresh and try again."
                            confirmationMessage={`Delete ${title || "this image"}?`}
                            variant="danger"
                          >
                            Delete
                          </DashboardActionButton>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
