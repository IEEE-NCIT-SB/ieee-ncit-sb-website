import {
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import postgres from "postgres";

const mode = process.env.STORAGE_MIGRATION_MODE;

if (mode === "empty") {
  console.log("Object storage migration skipped for a fresh/empty deployment.");
  process.exit(0);
}

if (mode !== "copy") {
  throw new Error("Set STORAGE_MIGRATION_MODE to 'copy' or 'empty'.");
}

const sourceEndpoint = process.env.STORAGE_MIGRATION_SOURCE_ENDPOINT;
const targetEndpoint = process.env.RUSTFS_ENDPOINT;
const bucket = process.env.RUSTFS_BUCKET || "ieee-ncit-media";
const accessKeyId = process.env.RUSTFS_ACCESS_KEY;
const secretAccessKey = process.env.RUSTFS_SECRET_KEY;
const sourceAccessKeyId = process.env.STORAGE_MIGRATION_SOURCE_ACCESS_KEY || accessKeyId;
const sourceSecretAccessKey = process.env.STORAGE_MIGRATION_SOURCE_SECRET_KEY || secretAccessKey;
const sourcePublicUrl = process.env.STORAGE_MIGRATION_SOURCE_PUBLIC_URL;
const targetPublicUrl = process.env.RUSTFS_PUBLIC_URL;
const databaseUrl = process.env.DATABASE_URL;

if (!sourceEndpoint || !targetEndpoint || !accessKeyId || !secretAccessKey ||
    !sourceAccessKeyId || !sourceSecretAccessKey ||
    !sourcePublicUrl || !targetPublicUrl || !databaseUrl) {
  throw new Error("Object storage copy requires endpoints, credentials, public URLs, and DATABASE_URL.");
}

function client(endpoint: string, keyId: string, secret: string) {
  return new S3Client({
    endpoint,
    region: process.env.RUSTFS_REGION || "us-east-1",
    credentials: { accessKeyId: keyId, secretAccessKey: secret },
    forcePathStyle: true,
  });
}

const source = client(sourceEndpoint, sourceAccessKeyId, sourceSecretAccessKey);
const target = client(targetEndpoint, accessKeyId, secretAccessKey);
const markerKey = ".ieee-ncit-minio-migration-v1.json";
const db = postgres(databaseUrl, { max: 1 });

function isNotFound(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return candidate.$metadata?.httpStatusCode === 404 ||
    candidate.name === "NotFound" ||
    candidate.name === "NoSuchKey";
}

async function alreadyMigrated(): Promise<boolean> {
  try {
    await target.send(new HeadObjectCommand({ Bucket: bucket, Key: markerKey }));
    return true;
  } catch (error) {
    if (isNotFound(error)) return false;
    throw error;
  }
}

async function rewriteStoredUrls() {
  const oldBase = sourcePublicUrl!.replace(/\/+$/, "");
  const newBase = targetPublicUrl!.replace(/\/+$/, "");
  if (oldBase === newBase) return;

  await db.begin(async (tx) => {
    const fields = [
      ["media", "url"],
      ["media", "thumbnail"],
      ["events", "cover_image"],
      ["posts", "cover_image"],
      ["team_members", "photo"],
    ] as const;

    for (const [table, column] of fields) {
      await tx.unsafe(
        `UPDATE ${table} SET ${column} = $2 || substring(${column} from char_length($1) + 1) ` +
          `WHERE ${column} IS NOT NULL AND left(${column}, char_length($1)) = $1`,
        [oldBase, newBase],
      );
    }

    for (const [table, column] of [
      ["pages", "content"],
      ["posts", "content"],
      ["site_settings", "value"],
    ] as const) {
      await tx.unsafe(
        `UPDATE ${table} SET ${column} = replace(${column}, $1, $2) ` +
          `WHERE ${column} IS NOT NULL AND position($1 in ${column}) > 0`,
        [oldBase, newBase],
      );
    }

    for (const table of ["events", "homepage_sections"] as const) {
      const column = table === "events" ? "gallery" : "content";
      await tx.unsafe(
        `UPDATE ${table} SET ${column} = replace(${column}::text, $1, $2)::jsonb ` +
          `WHERE ${column} IS NOT NULL AND position($1 in ${column}::text) > 0`,
        [oldBase, newBase],
      );
    }
  });
}

async function migrate() {
  if (await alreadyMigrated()) {
    console.log("Object storage copy already completed; leaving RustFS data untouched.");
    return;
  }

  let continuationToken: string | undefined;
  let objectCount = 0;
  let byteCount = 0;

  do {
    const page = await source.send(new ListObjectsV2Command({
      Bucket: bucket,
      ContinuationToken: continuationToken,
    }));

    for (const item of page.Contents ?? []) {
      if (!item.Key) continue;
      const object = await source.send(new GetObjectCommand({ Bucket: bucket, Key: item.Key }));
      const body = object.Body ? Buffer.from(await object.Body.transformToByteArray()) : Buffer.alloc(0);

      await target.send(new PutObjectCommand({
        Bucket: bucket,
        Key: item.Key,
        Body: body,
        ContentType: object.ContentType,
        CacheControl: object.CacheControl,
        ContentEncoding: object.ContentEncoding,
        ContentDisposition: object.ContentDisposition,
        Expires: object.Expires,
        Metadata: object.Metadata,
      }));

      objectCount += 1;
      byteCount += body.byteLength;
    }

    continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (continuationToken);

  await rewriteStoredUrls();

  const completedAt = new Date().toISOString();
  await target.send(new PutObjectCommand({
    Bucket: bucket,
    Key: markerKey,
    Body: JSON.stringify({ objectCount, byteCount, completedAt }),
    ContentType: "application/json",
    CacheControl: "no-store",
  }));

  console.log(`Copied ${objectCount} objects (${byteCount} bytes) from the legacy object store.`);
  console.log("The source object store and its volume were left unchanged for rollback.");
}

await migrate();
await Promise.all([source.destroy(), target.destroy(), db.end()]);
