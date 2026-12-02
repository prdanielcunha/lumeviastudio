#!/usr/bin/env bash
# Run in authenticated Cloud Shell only after reviewing the IAM changes.
set -euo pipefail
readonly PROJECT=millionsnest NUMBER=555464791734 DB=lumevia SA=lumevia-runtime REGION=us-central1 BUCKET=mn-lumevia-private-555464791734
[[ "$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')" == "$NUMBER" ]]
[[ "$(gcloud firestore databases describe --project="$PROJECT" --database="$DB" --format='value(name)')" == "projects/$PROJECT/databases/$DB" ]]
# Stop if service-account listing fails rather than assume nonexistence.
accounts="$(gcloud iam service-accounts list --project="$PROJECT" --format=json)"
if ! jq -e --arg email "$SA@$PROJECT.iam.gserviceaccount.com" 'any(.[]; .email==$email)' <<<"$accounts" >/dev/null; then
  gcloud iam service-accounts create "$SA" --project="$PROJECT" --display-name="Lumévia isolated runtime"
fi
# Named database condition from Firestore documentation. Does not grant unconditional data access.
gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$SA@$PROJECT.iam.gserviceaccount.com" --role=roles/datastore.user --condition="expression=resource.name==\"projects/$PROJECT/databases/$DB\",title=lumevia-database-only,description=Named database only" --quiet
# Do NOT grant access to the shared bucket, or modify current service accounts.
if [[ "${LUMEVIA_SETUP_MEDIA:-false}" == true ]]; then
  echo 'Confirm the dedicated bucket already exists with uniform access and public access prevention enforced.'
  gcloud storage buckets describe "gs://$BUCKET" --project="$PROJECT" --format=json > /tmp/lumevia-bucket.json
  jq -e --arg n "$BUCKET" --arg num "$NUMBER" '.name==$n and ((.projectNumber // .project_number)|tostring)==$num' /tmp/lumevia-bucket.json >/dev/null
  gcloud storage buckets add-iam-policy-binding "gs://$BUCKET" --member="serviceAccount:$SA@$PROJECT.iam.gserviceaccount.com" --role=roles/storage.objectAdmin
fi
echo 'Review inherited IAM and verify runtime denial of the default database BEFORE deploying the service.'
