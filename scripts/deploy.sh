#!/bin/bash
# HR Management Deployment Script
set -euo pipefail

REGION="af-south-1"
PROJECT="hr-mgmt"
ENV="${1:-production}"

echo "=== Deploying HR Management System ==="
echo "Environment: $ENV | Region: $REGION"

# 1. Package Lambda functions
echo ""
echo "[1/5] Packaging Lambda functions..."
cd backend
npm install --production
zip -r ../terraform/modules/lambda/placeholder.zip src/ node_modules/ -x "*.test.*"
cd ..
echo "Lambda functions packaged."

# 2. Terraform apply
echo ""
echo "[2/5] Applying Terraform infrastructure..."
cd terraform
terraform init -reconfigure
terraform apply -auto-approve \
  -var="environment=$ENV" \
  -var="db_password=${DB_PASSWORD:?DB_PASSWORD not set}" \
  -var="ses_from_email=${SES_EMAIL:?SES_EMAIL not set}"

API_URL=$(terraform output -raw api_gateway_url)
CF_URL=$(terraform output -raw cloudfront_url)
FRONTEND_BUCKET=$(terraform output -raw frontend_bucket)
COGNITO_POOL=$(terraform output -raw cognito_user_pool_id)
COGNITO_CLIENT=$(terraform output -raw cognito_client_id)
cd ..

# 3. Run database migrations
echo ""
echo "[3/5] Running database migrations..."
DB_HOST=$(cd terraform && terraform output -raw db_endpoint 2>/dev/null || echo "")
PGPASSWORD="${DB_PASSWORD}" psql \
  -h "${DB_HOST%%:*}" \
  -U "hradmin" \
  -d "hrmanagement" \
  -f database/migrations/001_initial_schema.sql \
  2>/dev/null || echo "Migrations may already be applied — continuing."

# 4. Build and deploy frontend
echo ""
echo "[4/5] Building React frontend..."
cd frontend
cat > .env.production <<EOF
REACT_APP_API_URL=$API_URL
REACT_APP_COGNITO_USER_POOL_ID=$COGNITO_POOL
REACT_APP_COGNITO_CLIENT_ID=$COGNITO_CLIENT
REACT_APP_AWS_REGION=$REGION
EOF

npm install
npm run build

echo "Deploying frontend to S3..."
aws s3 sync build/ "s3://$FRONTEND_BUCKET/" \
  --delete \
  --cache-control "public, max-age=31536000" \
  --region "$REGION"

# HTML files should not be cached
aws s3 cp "s3://$FRONTEND_BUCKET/index.html" "s3://$FRONTEND_BUCKET/index.html" \
  --cache-control "no-cache, no-store" \
  --content-type "text/html" \
  --region "$REGION"

cd ..

# 5. Invalidate CloudFront
echo ""
echo "[5/5] Invalidating CloudFront cache..."
CF_ID=$(cd terraform && terraform output -raw cloudfront_id 2>/dev/null || echo "")
if [ -n "$CF_ID" ]; then
  aws cloudfront create-invalidation --distribution-id "$CF_ID" --paths "/*" --region us-east-1
fi

echo ""
echo "=== Deployment Complete ==="
echo "Frontend:    $CF_URL"
echo "API Gateway: $API_URL"
echo ""
echo "Next steps:"
echo "  1. Verify SES email identity in AWS console"
echo "  2. Create first admin user: aws cognito-idp admin-create-user --user-pool-id $COGNITO_POOL --username admin@yourcompany.co.za"
echo "  3. Add admin to group:      aws cognito-idp admin-add-user-to-group --user-pool-id $COGNITO_POOL --username admin@yourcompany.co.za --group-name admin"
