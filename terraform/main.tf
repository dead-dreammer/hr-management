terraform {
  required_version = ">= 1.5"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }
  backend "s3" {
    bucket = "hr-mgmt-terraform-state"
    key    = "hr-management/terraform.tfstate"
    region = "af-south-1"
  }
}

provider "aws" {
  region = var.aws_region
  default_tags {
    tags = {
      Project     = "hr-management"
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}

module "vpc" {
  source      = "./modules/vpc"
  environment = var.environment
  project     = var.project_name
}

module "rds" {
  source            = "./modules/rds"
  environment       = var.environment
  project           = var.project_name
  vpc_id            = module.vpc.vpc_id
  private_subnet_ids = module.vpc.private_subnet_ids
  db_password       = var.db_password
}

module "cognito" {
  source      = "./modules/cognito"
  environment = var.environment
  project     = var.project_name
  ses_from_email = var.ses_from_email
}

module "s3_cloudfront" {
  source      = "./modules/s3_cloudfront"
  environment = var.environment
  project     = var.project_name
}

module "sqs" {
  source      = "./modules/sqs"
  environment = var.environment
  project     = var.project_name
}

module "ses" {
  source         = "./modules/ses"
  environment    = var.environment
  project        = var.project_name
  from_email     = var.ses_from_email
}

module "lambda" {
  source              = "./modules/lambda"
  environment         = var.environment
  project             = var.project_name
  vpc_id              = module.vpc.vpc_id
  private_subnet_ids  = module.vpc.private_subnet_ids
  db_host             = module.rds.db_endpoint
  db_name             = var.db_name
  db_username         = var.db_username
  db_password         = var.db_password
  cognito_user_pool_id = module.cognito.user_pool_id
  document_bucket     = module.s3_cloudfront.document_bucket_name
  notification_queue_url = module.sqs.notification_queue_url
  ses_from_email      = var.ses_from_email
}

module "api_gateway" {
  source             = "./modules/api_gateway"
  environment        = var.environment
  project            = var.project_name
  lambda_invoke_arns = module.lambda.invoke_arns
  lambda_function_names = module.lambda.function_names
  cognito_user_pool_arn = module.cognito.user_pool_arn
}

module "step_functions" {
  source             = "./modules/step_functions"
  environment        = var.environment
  project            = var.project_name
  lambda_arns        = module.lambda.function_arns
}

module "eventbridge" {
  source                  = "./modules/eventbridge"
  environment             = var.environment
  project                 = var.project_name
  lambda_arns             = module.lambda.function_arns
  lambda_function_names   = module.lambda.function_names
  step_function_arns      = module.step_functions.state_machine_arns
}
