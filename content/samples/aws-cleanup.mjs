import * as s3 from "@aws-sdk/client-s3";

// Files under uploads/ are deleted 30 days after they came in.
await new s3.S3Client({}).send(
  new s3.PutBucketLifecycleConfigurationCommand({
    Bucket: "books",
    LifecycleConfiguration: { Rules: [{
      ID: "old-uploads", Status: "Enabled",
      Filter: { Prefix: "uploads/" }, Expiration: { Days: 30 },
    }] },
  }),
);
