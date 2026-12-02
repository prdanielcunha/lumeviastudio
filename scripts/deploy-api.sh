#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/release-guard.mjs
readonly PROJECT=millionsnest REGION=us-central1 SA=lumevia-runtime@millionsnest.iam.gserviceaccount.com
[[ "$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')" == 555464791734 ]]
[[ "$(gcloud firestore databases describe --project="$PROJECT" --database=lumevia --format='value(name)')" == "projects/$PROJECT/databases/lumevia" ]]
gcloud iam service-accounts describe "$SA" --project="$PROJECT" >/dev/null
[[ "${LUMEVIA_IAM_VERIFIED:-false}" == true ]] || { echo 'Verify runtime IAM named-database condition and lack of default access before deployment.'; exit 1; }
IMAGE="$REGION-docker.pkg.dev/$PROJECT/millionsnest-web/lumevia-api:$(git rev-parse HEAD)"
gcloud auth configure-docker "$REGION-docker.pkg.dev" --quiet
docker build -t "$IMAGE" backend
docker push "$IMAGE"
MEDIA=false
if [[ "${LUMEVIA_ENABLE_MEDIA:-false}" == true ]]; then
  gcloud storage buckets describe gs://mn-lumevia-private-555464791734 --project="$PROJECT" >/dev/null
  MEDIA=true
fi
gcloud run deploy lumevia-api --project="$PROJECT" --region="$REGION" --image="$IMAGE" --service-account="$SA" --allow-unauthenticated --min-instances=0 --max-instances=2 --concurrency=8 --cpu=1 --memory=512Mi --timeout=60 --port=8080 --set-env-vars="FIREBASE_PROJECT_ID=$PROJECT,LUMEVIA_DATABASE_ID=lumevia,LUMEVIA_ENABLE_MEDIA=$MEDIA,LUMEVIA_BUCKET=mn-lumevia-private-555464791734,LUMEVIA_RELEASE=$(git rev-parse HEAD)"
URL="$(gcloud run services describe lumevia-api --project="$PROJECT" --region="$REGION" --format='value(status.url)')"
curl --fail --silent --show-error "$URL/healthz" | jq -e --arg sha "$(git rev-parse HEAD)" '.ok==true and .release==$sha'
echo 'Configure GitHub LUMEVIA_API_ENABLED=true then publish only hosting:lumevia using firebase.api.json.'
