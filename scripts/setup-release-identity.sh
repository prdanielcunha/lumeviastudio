#!/usr/bin/env bash
# Run only as MillionsNest project administrator after reviewing this script.
# Creates a dedicated GitHub federation and deployment principal; never modifies existing providers/roles.
set -euo pipefail
readonly PROJECT=millionsnest NUMBER=555464791734 POOL=mn-lumevia-github PROVIDER=github SA=lumevia-hosting-deployer REPO_ID=1479826370
[[ "$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')" == "$NUMBER" ]]
if ! gcloud iam service-accounts describe "$SA@$PROJECT.iam.gserviceaccount.com" --project="$PROJECT" >/dev/null 2>&1; then
  gcloud iam service-accounts create "$SA" --project="$PROJECT" --display-name="Lumévia Hosting deployer"
fi
if ! gcloud iam workload-identity-pools describe "$POOL" --project="$PROJECT" --location=global >/dev/null 2>&1; then
  gcloud iam workload-identity-pools create "$POOL" --project="$PROJECT" --location=global --display-name="Lumévia GitHub release"
fi
if ! gcloud iam workload-identity-pools providers describe "$PROVIDER" --project="$PROJECT" --location=global --workload-identity-pool="$POOL" >/dev/null 2>&1; then
  gcloud iam workload-identity-pools providers create-oidc "$PROVIDER" --project="$PROJECT" --location=global --workload-identity-pool="$POOL" --issuer-uri="https://token.actions.githubusercontent.com" --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" --attribute-condition="assertion.repository_id=='$REPO_ID' && assertion.repository=='prdanielcunha/lumeviastudio' && assertion.ref=='refs/heads/main'"
fi
# Verify the exact provider before adding its binding. Do not change an existing provider.
gcloud iam workload-identity-pools providers describe "$PROVIDER" --project="$PROJECT" --location=global --workload-identity-pool="$POOL" --format=json | jq -e --arg condition "assertion.repository_id=='$REPO_ID' && assertion.repository=='prdanielcunha/lumeviastudio' && assertion.ref=='refs/heads/main'" '.attributeCondition==$condition and .oidc.issuerUri=="https://token.actions.githubusercontent.com" and .attributeMapping["attribute.repository_id"]=="assertion.repository_id"' >/dev/null
gcloud iam service-accounts add-iam-policy-binding "$SA@$PROJECT.iam.gserviceaccount.com" --project="$PROJECT" --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$NUMBER/locations/global/workloadIdentityPools/$POOL/attribute.repository_id/$REPO_ID" --quiet
# Firebase Hosting admin is a project-level role, not a Firestore data role.
# The release command targets only the Lumévia site; project-level Hosting IAM is still broader.
gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$SA@$PROJECT.iam.gserviceaccount.com" --role=roles/firebasehosting.admin --condition=None --quiet
gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$SA@$PROJECT.iam.gserviceaccount.com" --role=roles/firebase.viewer --condition=None --quiet
echo 'Dedicated WIF identity prepared. No service-account JSON key created.'
