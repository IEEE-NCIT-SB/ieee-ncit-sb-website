export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-6 px-4 py-16">
      <div className="h-10 w-1/3 rounded bg-site-line" />
      <div className="h-4 w-2/3 rounded bg-site-tint" />
      <div className="grid gap-6 md:grid-cols-3">
        <div className="h-48 rounded-2xl bg-site-tint" />
        <div className="h-48 rounded-2xl bg-site-tint" />
        <div className="h-48 rounded-2xl bg-site-tint" />
      </div>
    </div>
  );
}
