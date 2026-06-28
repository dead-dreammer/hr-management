variable "aws_region" {
  description = "AWS region"
  default     = "af-south-1"
}

variable "environment" {
  description = "Deployment environment"
  default     = "production"
}

variable "project_name" {
  description = "Project name used for resource naming"
  default     = "hr-mgmt"
}

variable "db_name" {
  description = "RDS database name"
  default     = "hrmanagement"
}

variable "db_username" {
  description = "RDS master username"
  default     = "hradmin"
}

variable "db_password" {
  description = "RDS master password"
  sensitive   = true
}

variable "ses_from_email" {
  description = "Verified SES sender email address"
}
