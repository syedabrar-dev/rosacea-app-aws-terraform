#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TF_DIR="$ROOT/deploy/terraform"
BUCKET="$(terraform -chdir="$TF_DIR" output -raw frontend_bucket)"
DIST_ID="$(terraform -chdir="$TF_DIR" output -raw frontend_distribution_id)"

cd "$ROOT/frontend"
VITE_API_URL="" npm run build
aws s3 sync dist/ "s3://$BUCKET/" --delete
aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths '/*'
echo "Frontend uploaded. Open: $(terraform -chdir="$TF_DIR" output -raw website_url)"
