output "website_url" {
  description = "HTTPS website address. CloudFront may take several minutes to finish deploying."
  value       = "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "aws_region" {
  value = var.aws_region
}

output "frontend_bucket" {
  value = aws_s3_bucket.frontend.bucket
}

output "ecr_repository_url" {
  value = aws_ecr_repository.api.repository_url
}

output "api_load_balancer_url" {
  description = "API origin used by CloudFront; use website_url for browser access."
  value       = "http://${aws_lb.api.dns_name}"
}

output "frontend_distribution_id" {
  value = aws_cloudfront_distribution.site.id
}
