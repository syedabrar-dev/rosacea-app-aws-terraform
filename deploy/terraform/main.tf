data "aws_availability_zones" "available" {
  state = "available"
}

locals {
  name = var.project_name
  azs  = slice(data.aws_availability_zones.available.names, 0, 2)
  common_env = [
    { name = "COOKIE_SECURE", value = "true" },
    { name = "DATABASE_URL", value = "sqlite:////app/instance/users.sqlite3" },
    { name = "CORS_ORIGINS", value = "https://${aws_cloudfront_distribution.site.domain_name}" },
    { name = "GEMINI_MODEL", value = "gemini-2.5-flash" },
    { name = "GROQ_MODEL", value = "llama-3.3-70b-versatile" },
  ]
}
