import { listMedia, uploadMedia, deleteMedia } from "@/lib/actions/media";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, Panel, EmptyState } from "@/components/dashboard";

export const dynamic = "force-dynamic";

const fieldLabel = "mb-1.5 block text-sm font-medium text-ieee-navy";
const sectionTitle = "font-display text-base font-semibold text-ieee-navy";

export default async function MediaLibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const items = await listMedia(q);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media Library"
        description="Upload and manage images stored in RustFS."
      />

      <Panel padding="md">
        <form
          action={async (fd) => {
            "use server";
            await uploadMedia(fd);
          }}
          className="space-y-5"
        >
          <h2 className={sectionTitle}>Upload image</h2>
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[200px] flex-1">
              <label className={fieldLabel}>File</label>
              <Input type="file" name="file" accept="image/*" required />
            </div>
            <div className="min-w-[160px] flex-1">
              <label className={fieldLabel}>Alt text</label>
              <Input name="alt" placeholder="Describe the image" />
            </div>
            <div className="min-w-[120px] w-40">
              <label className={fieldLabel}>Folder</label>
              <Input name="folder" defaultValue="general" />
            </div>
            <Button type="submit">Upload</Button>
          </div>
        </form>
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-xl border border-[var(--dash-border)] bg-white transition-colors duration-150 hover:border-ieee-blue"
            >
              <div className="aspect-video bg-[var(--dash-muted)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail || item.url}
                  alt={item.alt || ""}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-2 p-3">
                <p className="truncate text-xs text-slate-600">{item.alt || item.key}</p>
                <p className="truncate font-mono text-[10px] text-slate-400">{item.url}</p>
                <form
                  action={async () => {
                    "use server";
                    await deleteMedia(item.id);
                  }}
                >
                  <Button type="submit" variant="danger" size="sm">
                    Delete
                  </Button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
