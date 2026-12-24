# Builds this folder and runs it; idle costs nothing
gcloud run deploy books-api \
  --source . \
  --region us-west1 \
  --min-instances 0 \
  --max-instances 3 \
  --no-allow-unauthenticated
