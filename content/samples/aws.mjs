import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({});

// A private file, shared by a link that works for 5 minutes.
// Checked before this: may this visitor see this file?
export function handler({ key }) {
  const file = { Bucket: "books", Key: key };
  const get = new GetObjectCommand(file);
  return getSignedUrl(s3, get, { expiresIn: 300 });
}
