# How-to: sync Discord photo albums

Import photo galleries from a Discord `#photos` channel export into RustFS object storage and CMS event records.

## Prerequisites

- Local or target PostgreSQL (`DATABASE_URL`) and RustFS (`RUSTFS_*`) environment variables configured in `.env`.
- An HTML export of the `#photos` channel created with [DiscordChatExporter](https://github.com/Tyrrrz/DiscordChatExporter).

## Steps

1. Place the exported HTML file in the repository root (filenames matching `*DiscordKit*.html` are git-ignored) or pass its explicit path.
2. Run a dry run first while the Discord CDN links are still valid:

   ```bash
   pnpm photos:sync -- --dry-run
   ```

3. Run the import:

   ```bash
   pnpm photos:sync -- "path/to/export.html"
   ```

## Customizing titles & slugs

Optional title and slug overrides live in [`scripts/discord-photo-events.json`](../../scripts/discord-photo-events.json). Re-running the script upserts events by slug without duplicating albums.

> **Note:** HEIC attachments are skipped unless `libvips` / `libheif` is available to `sharp`. Convert HEIC photos to JPEG or PNG offline before running the sync.
