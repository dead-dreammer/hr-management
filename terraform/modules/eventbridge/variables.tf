variable "environment" {}
variable "project" {}
variable "lambda_arns" { type = map(string) }
variable "lambda_function_names" { type = map(string) }
variable "step_function_arns" { type = map(string) }
