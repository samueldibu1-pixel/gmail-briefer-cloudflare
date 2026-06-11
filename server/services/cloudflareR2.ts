/**
 * Cloudflare R2 storage adapter
 * Replaces Manus S3 storage with free Cloudflare R2
 */

import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const R2_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || "";
const R2_ACCESS_KEY_ID = process.env.CLOUDFLARE_ACCESS_KEY_ID || "";
const R2_SECRET_ACCESS_KEY = process.env.CLOUDFLARE_SECRET_ACCESS_KEY || "";
const R2_BUCKET_NAME = process.env.CLOUDFLARE_BUCKET_NAME || "gmail-briefer";

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return s3Client;
}

/**
 * Upload file to Cloudflare R2
 */
export async function uploadToR2(
  key: string,
  data: Buffer | string,
  contentType: string = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  try {
    const client = getS3Client();
    const buffer = typeof data === "string" ? Buffer.from(data) : data;

    await client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      })
    );

    // Generate public URL (assumes bucket is public)
    const url = `https://${R2_BUCKET_NAME}.${R2_ACCOUNT_ID}.r2.dev/${key}`;

    return { key, url };
  } catch (error) {
    console.error("[R2] Upload failed", error);
    throw new Error(`Failed to upload to R2: ${(error as Error).message}`);
  }
}

/**
 * Get signed URL for downloading file from R2
 */
export async function getSignedDownloadUrl(key: string, expiresIn: number = 3600): Promise<string> {
  try {
    const client = getS3Client();

    const url = await getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: key,
      }),
      { expiresIn }
    );

    return url;
  } catch (error) {
    console.error("[R2] Get signed URL failed", error);
    throw new Error(`Failed to get signed URL: ${(error as Error).message}`);
  }
}

/**
 * Check if R2 is configured
 */
export function isR2Configured(): boolean {
  return !!(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY);
}
