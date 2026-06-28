output "api_gateway_url" {
  description = "API Gateway invoke URL"
  value       = module.api_gateway.invoke_url
}

output "cloudfront_url" {
  description = "CloudFront distribution URL"
  value       = module.s3_cloudfront.cloudfront_url
}

output "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  value       = module.cognito.user_pool_id
}

output "cognito_client_id" {
  description = "Cognito App Client ID"
  value       = module.cognito.client_id
}

output "document_bucket" {
  description = "S3 bucket for documents"
  value       = module.s3_cloudfront.document_bucket_name
}

output "frontend_bucket" {
  description = "S3 bucket for frontend assets"
  value       = module.s3_cloudfront.frontend_bucket_name
}
