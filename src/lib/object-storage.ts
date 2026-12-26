import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

const BUCKET = 'uploads';

let client: S3Client | undefined;

function getClient(): S3Client {
  if (client) return client;

  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  const endpoint = process.env.AWS_ENDPOINT_URL_S3;
  const region = process.env.AWS_REGION;
  if (!accessKeyId || !secretAccessKey || !endpoint || !region) {
    const missing = [
      !accessKeyId && 'AWS_ACCESS_KEY_ID',
      !secretAccessKey && 'AWS_SECRET_ACCESS_KEY',
      !endpoint && 'AWS_ENDPOINT_URL_S3',
      !region && 'AWS_REGION',
    ].filter(Boolean);
    throw new Error(
      `Missing required Neon Object Storage environment variable(s): ${missing.join(', ')}`
    );
  }

  client = new S3Client({
    endpoint,
    region,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: true,
  });
  return client;
}

export async function putStoredObject(
  key: string,
  body: Buffer,
  contentType: string
): Promise<void> {
  await getClient().send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
}

export async function getStoredObject(key: string): Promise<Uint8Array> {
  const response = await getClient().send(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    })
  );
  if (!response.Body) {
    throw new Error('Neon Object Storage returned an empty object body.');
  }
  return response.Body.transformToByteArray();
}

export async function deleteStoredObject(key: string): Promise<void> {
  await getClient().send(
    new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key,
    })
  );
}

export function isStoredObjectNotFound(error: unknown): boolean {
  return error instanceof Error && error.name === 'NoSuchKey';
}
