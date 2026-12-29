import * as s3 from "@aws-sdk/client-s3";

// This takes the place of all the rules the bucket had.
const uploads = {
  ID: "old-uploads", Status: "Enabled",
  Filter: { Prefix: "uploads/" }, Expiration: { Days: 30 },
  NoncurrentVersionExpiration: { NoncurrentDays: 1 },
};
const change = new s3.PutBucketLifecycleConfigurationCommand({
  Bucket: "books", LifecycleConfiguration: { Rules: [uploads] },
});
await new s3.S3Client({}).send(change);
