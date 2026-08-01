/**
 * Sync DiscordChatExporter HTML (photos channel) → RustFS + events.gallery
 *
 * Usage:
 *   pnpm photos:sync -- --dry-run
 *   pnpm photos:sync -- "[DiscordKit] photos_IEEE NCIT_20260801_084304.html"
 *
 * Re-run is idempotent (upserts by slug `discord-{messageId}` or override slug).
 * Discord CDN signed URLs expire — re-export the HTML before syncing if downloads fail.
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve, basename } from "node:path";
import { pathToFileURL } from "node:url";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq } from "drizzle-orm";
import * as schema from "../lib/db/schema";
import { slugify } from "../lib/utils";

/** Load `.env` into process.env when keys are unset (no dotenv dependency). */
function loadEnvFile() {
  const envPath = resolve(process.cwd(), ".env");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx < 1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

type Override = {
  title?: string;
  slug?: string;
  category?: "workshop" | "seminar" | "competition" | "social" | "other";
  venue?: string;
  isOnline?: boolean;
  skip?: boolean;
};

type PhotoGroup = {
  messageId: string;
  timestamp: string | null;
  startDate: Date;
  images: { url: string; filename: string }[];
  captions: string[];
};

const NOISE =
  /^(yes|no|ok|okay|vayo|lamo|posted|page|nai xaina|yai \d|k xa|yo ho|copy paste|make it short|@)/i;

function parseArgs(argv: string[]) {
  const dryRun = argv.includes("--dry-run");
  const pathArg = argv.find((a) => !a.startsWith("--") && a.endsWith(".html"));
  const htmlPath = resolve(
    process.cwd(),
    pathArg || "[DiscordKit] photos_IEEE NCIT_20260801_084304.html",
  );
  return { dryRun, htmlPath };
}

function parseDiscordDate(title: string | null): Date {
  if (!title) return new Date();
  // e.g. "1/11/25, 10:02 PM"
  const d = new Date(title);
  if (!Number.isNaN(d.getTime())) return d;
  return new Date();
}

function stripHtml(s: string) {
  return s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function parseGroups(html: string): PhotoGroup[] {
  const chunks = html.split(/<div class="chatlog__message-group">/).slice(1);
  const groups: PhotoGroup[] = [];

  for (const chunk of chunks) {
    const mid = chunk.match(/data-message-id="(\d+)"/)?.[1];
    if (!mid) continue;

    const timestamp = chunk.match(/chatlog__timestamp" title="([^"]+)"/)?.[1] ?? null;
    const images: PhotoGroup["images"] = [];
    const seen = new Set<string>();

    for (const m of chunk.matchAll(
      /href="(https:\/\/cdn\.discordapp\.com\/attachments\/[^"]+)"/g,
    )) {
      const url = m[1];
      if (seen.has(url)) continue;
      seen.add(url);
      const filename =
        decodeURIComponent(url.split("/").pop()?.split("?")[0] || `img-${images.length}.jpg`);
      images.push({ url, filename });
    }

    const captions: string[] = [];
    for (const m of chunk.matchAll(/chatlog__markdown-preserve">([\s\S]*?)<\/span>/g)) {
      const text = stripHtml(m[1]);
      if (!text || text.length < 4 || NOISE.test(text)) continue;
      if (text.startsWith("http")) continue;
      captions.push(text);
    }

    groups.push({
      messageId: mid,
      timestamp,
      startDate: parseDiscordDate(timestamp),
      images,
      captions,
    });
  }

  // Attach nearest following caption to photo groups that have none
  for (let i = 0; i < groups.length; i++) {
    if (groups[i].images.length === 0 || groups[i].captions.length > 0) continue;
    for (let j = i + 1; j < Math.min(i + 4, groups.length); j++) {
      if (groups[j].captions.length > 0) {
        groups[i].captions.push(...groups[j].captions);
        break;
      }
    }
  }

  return groups.filter((g) => g.images.length > 0);
}

function titleFromCaptions(captions: string[], fallbackDate: Date) {
  const best = captions.find((c) => c.length >= 12 && !NOISE.test(c));
  if (best) {
    const oneLine = best.split(/[.!\n]/)[0].trim();
    return oneLine.slice(0, 180);
  }
  return `Event photos — ${fallbackDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

async function main() {
  loadEnvFile();
  const { uploadImageBuffer } = await import("../lib/rustfs");

  const { dryRun, htmlPath } = parseArgs(process.argv.slice(2));

  if (!existsSync(htmlPath)) {
    console.error(`HTML not found: ${htmlPath}`);
    process.exit(1);
  }

  const overridesPath = resolve(process.cwd(), "scripts/discord-photo-events.json");
  const overrides: Record<string, Override> = existsSync(overridesPath)
    ? JSON.parse(readFileSync(overridesPath, "utf8"))
    : {};

  const html = readFileSync(htmlPath, "utf8");
  const groups = parseGroups(html);

  console.log(`Parsed ${groups.length} photo groups from ${basename(htmlPath)}`);
  if (dryRun) {
    for (const g of groups) {
      const o = overrides[g.messageId] || {};
      if (o.skip) {
        console.log(`SKIP ${g.messageId} (${g.images.length} imgs)`);
        continue;
      }
      const title = o.title || titleFromCaptions(g.captions, g.startDate);
      const slug = o.slug || `discord-${g.messageId}`;
      console.log(
        `• ${g.timestamp} | ${g.images.length} imgs | ${slug}\n  ${title.slice(0, 100)}`,
      );
    }
    console.log("\nDry run complete — no uploads or DB writes.");
    return;
  }

  const databaseUrl =
    process.env.DATABASE_URL ||
    "postgresql://ieee_ncit:ieee_ncit_secret@localhost:5432/ieee_ncit";
  const queryClient = postgres(databaseUrl);
  const db = drizzle(queryClient, { schema });

  // Ensure system author exists
  await db
    .insert(schema.users)
    .values({
      id: "admin-user-id",
      email: "admin@ncit.edu.np",
      name: "Discord Sync",
      role: "admin",
      isActive: true,
    })
    .onConflictDoNothing();

  let synced = 0;
  let failed = 0;

  for (const g of groups) {
    const o = overrides[g.messageId] || {};
    if (o.skip) {
      console.log(`Skipping ${g.messageId}`);
      continue;
    }

    const title = o.title || titleFromCaptions(g.captions, g.startDate);
    const slug = o.slug || `discord-${g.messageId}`;
    const category = o.category || "other";
    const folder = `events/${slugify(slug)}`;

    console.log(`\nSyncing ${slug} (${g.images.length} images)…`);

    const galleryUrls: string[] = [];

    for (const img of g.images) {
      try {
        const res = await fetch(img.url);
        if (!res.ok) {
          console.warn(`  ! download failed ${res.status}: ${img.filename}`);
          failed++;
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        const mime = res.headers.get("content-type") || "image/jpeg";
        const safeMime = mime.startsWith("image/") ? mime.split(";")[0]! : "image/jpeg";
        const uploaded = await uploadImageBuffer(buf, safeMime, folder, img.filename);

        await db.insert(schema.media).values({
          url: uploaded.url,
          key: uploaded.key,
          thumbnail: uploaded.thumbnail,
          alt: `${title} — ${img.filename}`,
          mime: safeMime,
          size: buf.length,
          folder,
          uploadedBy: "admin-user-id",
        });

        galleryUrls.push(uploaded.url);
        process.stdout.write(".");
      } catch (err) {
        console.warn(`\n  ! ${img.filename}:`, err instanceof Error ? err.message : err);
        failed++;
      }
    }
    console.log("");

    if (galleryUrls.length === 0) {
      console.warn(`  No images uploaded for ${slug} — skipping event upsert`);
      continue;
    }

    const description =
      g.captions[0] ||
      `<p>Photo album synced from the IEEE NCIT Discord photos channel (${g.timestamp || "unknown date"}).</p>`;

    const existingRows = await db
      .select()
      .from(schema.events)
      .where(eq(schema.events.slug, slug))
      .limit(1);
    const existing = existingRows[0];

    if (existing) {
      await db
        .update(schema.events)
        .set({
          title,
          description:
            typeof description === "string" && description.startsWith("<")
              ? description
              : `<p>${description}</p>`,
          shortDescription: title.slice(0, 160),
          category,
          status: "published",
          startDate: g.startDate,
          venue: o.venue ?? existing.venue,
          isOnline: o.isOnline ?? existing.isOnline,
          coverImage: galleryUrls[0],
          gallery: galleryUrls,
          registrationOpen: false,
        })
        .where(eq(schema.events.id, existing.id));
      console.log(`  Updated event #${existing.id}`);
    } else {
      const [row] = await db
        .insert(schema.events)
        .values({
          title,
          slug,
          description:
            typeof description === "string" && description.startsWith("<")
              ? description
              : `<p>${description}</p>`,
          shortDescription: title.slice(0, 160),
          category,
          status: "published",
          startDate: g.startDate,
          venue: o.venue ?? null,
          isOnline: o.isOnline ?? false,
          coverImage: galleryUrls[0],
          gallery: galleryUrls,
          registrationOpen: false,
          createdBy: "admin-user-id",
        })
        .returning();
      console.log(`  Created event #${row.id}`);
    }

    synced++;
  }

  console.log(`\nDone. Synced ${synced} events. Download/upload failures: ${failed}.`);
  await queryClient.end({ timeout: 5 });
}

const isDirect =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirect) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
