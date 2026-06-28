variable "environment" {}
variable "project" {}
variable "vpc_id" {}
variable "private_subnet_ids" { type = list(string) }
variable "db_host" {}
variable "db_name" {}
variable "db_username" {}
variable "db_password" { sensitive = true }
variable "cognito_user_pool_id" {}
variable "document_bucket" {}
variable "notification_queue_url" {}
variable "ses_from_email" {}
