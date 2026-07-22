import { S3Client, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import sharp from "sharp";

const s3 = new S3Client({
  endpoint: process.env.RUSTFS_ENDPOINT!,
  region: process.env.RUSTFS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.RUSTFS_ACCESS_KEY!,
    secretAccessKey: process.env.RUSTFS_SECRET_KEY!,
  },
  forcePathStyle: true,
});

const BUCKET = process.env.RUSTFS_BUCKET!;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

type ImageSize = { width: number; height: number; suffix: string };

const SIZES: ImageSize[] = [
  { width: 1920, height: 1080, suffix: "lg" },
  { width: 800, height: 600, suffix: "md" },
  { width: 400, height: 300, suffix: "sm" },
  { width: 150, height: 150, suffix: "thumb" },
];

export async function uploadImage(file: File, folder: string = "general"): Promise<{ url: string; thumbnail: string; sizes: Record<string, string> }> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`Invalid file type: ${file.type}. Allowed: ${ALLOWED_TYPES.join(", ")}`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.type.split("/")[1];
  const key = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

  const sizes: Record<string, string> = {};

  for (const size of SIZES) {
    const resized = await sharp(buffer)
      .resize(size.width, size.height, { fit: "cover", position: "center" })
      .webp({ quality: 80 })
      .toBuffer();

    const sizeKey = `${key}_${size.suffix}.webp`;
    await s3.send(new PutObjectCommand({
      Bucket: BUCKET,
      Key: sizeKey,
      Body: resized,
      ContentType: "image/webp",
      CacheControl: "public, max-age=31536000, immutable",
    }));

    sizes[size.suffix] = `${process.env.RUSTFS_ENDPOINT}/${BUCKET}/${sizeKey}`;
  }

  const originalKey = `${key}_original.${ext}`;
  await s3.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: originalKey,
    Body: buffer,
    ContentType: file.type,
    CacheControl: "public, max-age=31536000, immutable",
  }));

  return {
    url: `${process.env.RUSTFS_ENDPOINT}/${BUCKET}/${originalKey}`,
    thumbnail: sizes.thumb,
    sizes,
  };
}

export async function deleteImage(key: string): Promise<void> {
  const prefix = key.split("_").slice(0, -1).join("_");

  const list = await s3.send(new ListObjectsV2Command({
    Bucket: BUCKET,
    Prefix: prefix,
  }));

  if (list.Contents) {
    await Promise.all(
      list.Contents.map((item) =>
        s3.send(new DeleteObjectCommand({
          Bucket: BUCKET,
          Key: item.Key!,
        }))
      )
    );
  }
}

export async function getUploadUrl(key: string, contentType: string): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });

  return getSignedUrl(s3, command, { expiresIn: 3600 });
}
