variable "environment" {}
variable "project" {}
variable "lambda_invoke_arns" { type = map(string) }
variable "lambda_function_names" { type = map(string) }
variable "cognito_user_pool_arn" {}
