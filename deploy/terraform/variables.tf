variable "aws_region" {
  description = "AWS region for the application. CloudFront itself is global."
  type        = string
  default     = "ap-southeast-2"
}

variable "project_name" {
  description = "Short lowercase name used to identify AWS resources."
  type        = string
  default     = "dermalens-demo"
}

variable "gemini_api_key" {
  description = "Optional Gemini key for the chatbot. Leave blank if unused."
  type        = string
  sensitive   = true
  default     = ""
}

variable "groq_api_key" {
  description = "Optional Groq key for the chatbot. Leave blank if unused."
  type        = string
  sensitive   = true
  default     = ""
}

variable "api_image_tag" {
  description = "Container tag already pushed to this project's ECR repository."
  type        = string
  default     = "latest"
}
