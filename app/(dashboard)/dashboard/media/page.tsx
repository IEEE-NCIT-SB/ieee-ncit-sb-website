import { listMedia, uploadMedia, deleteMedia } from "@/lib/actions/media";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

export default async function MediaLibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const items = await listMedia(q);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ieee-navy">Media Library</h1>
        <p className="text-sm text-slate-500">Upload and manage images (RustFS)</p>
      </div>

      <form action={async (fd) => {
        "use server";
        await uploadMedia(fd);
      }} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <label className="mb-1 block text-sm font-medium">File</label>
          <Input type="file" name="file" accept="image/*" required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Alt text</label>
          <Input name="alt" placeholder="Describe the image" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Folder</label>
          <Input name="folder" defaultValue="general" />
        </div>
        <Button type="submit">Upload</Button>
      </form>

      <form className="flex gap-2">
        <Input name="q" defaultValue={q ?? ""} placeholder="Search media..." />
        <Button type="submit" variant="outline">Search</Button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="aspect-video bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.thumbnail || item.url} alt={item.alt || ""} className="h-full w-full object-cover" />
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
                <Button type="submit" variant="danger" size="sm">Delete</Button>
              </form>
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 && (
        <p className="text-center text-sm text-slate-400">No media yet. Upload your first image.</p>
      )}
    </div>
  );
}
