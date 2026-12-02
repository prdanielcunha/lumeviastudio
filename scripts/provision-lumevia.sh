#!/usr/bin/env bash
# Authenticated operator or authorized one-time GitHub WIF only.
# Does not change billing, IAM, existing resources, default DB or auth providers.
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/release-guard.mjs
readonly PROJECT=millionsnest SITE=mn-lumevia-555464791734 DB=lumevia REGION=us-central1
actual="$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')"
[[ "$actual" == 555464791734 ]] || { echo 'Unexpected project number'; exit 1; }
# List only; a failure is fatal, never interpreted as nonexistence.
dbs="$(gcloud firestore databases list --project="$PROJECT" --format=json)"
if ! jq -e --arg name "projects/$PROJECT/databases/$DB" 'any(.[]; .name==$name)' <<<"$dbs" >/dev/null; then
  gcloud firestore databases create --project="$PROJECT" --database="$DB" --location="$REGION" --type=firestore-native --delete-protection --quiet
fi
database="$(gcloud firestore databases describe --project="$PROJECT" --database="$DB" --format=json)"
jq -e --arg name "projects/$PROJECT/databases/$DB" '.name==$name and .type=="FIRESTORE_NATIVE" and .locationId=="us-central1" and .deleteProtectionState=="DELETE_PROTECTION_ENABLED"' <<<"$database" >/dev/null
# Scope rules to the named database, never the default.
npx --no-install firebase deploy --only firestore:lumevia --project "$PROJECT" --config firebase.json --non-interactive
sites="$(npx --no-install firebase hosting:sites:list --project "$PROJECT" --json)"
if ! jq -e --arg name "projects/$PROJECT/sites/$SITE" --arg id "$SITE" '(.result | if type=="array" then . else .sites // [] end) | any(.[]; .name==$name or .siteId==$id or (.name // "" | endswith("/"+$id)))' <<<"$sites" >/dev/null; then
  npx --no-install firebase hosting:sites:create "$SITE" --project "$PROJECT" --non-interactive
fi
echo 'Named Firestore and dedicated Hosting prepared. Shared authentication providers unchanged.'
