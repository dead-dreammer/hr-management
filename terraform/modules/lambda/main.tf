data "aws_iam_policy_document" "lambda_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "lambda" {
  name               = "${var.project}-${var.environment}-lambda-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume_role.json
}

resource "aws_iam_role_policy" "lambda" {
  name = "${var.project}-${var.environment}-lambda-policy"
  role = aws_iam_role.lambda.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ]
        Resource = "arn:aws:logs:*:*:*"
      },
      {
        Effect = "Allow"
        Action = [
          "ec2:CreateNetworkInterface",
          "ec2:DescribeNetworkInterfaces",
          "ec2:DeleteNetworkInterface"
        ]
        Resource = "*"
      },
      {
        Effect = "Allow"
        Action = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:GetSignedUrl"]
        Resource = "arn:aws:s3:::${var.document_bucket}/*"
      },
      {
        Effect   = "Allow"
        Action   = ["s3:ListBucket"]
        Resource = "arn:aws:s3:::${var.document_bucket}"
      },
      {
        Effect   = "Allow"
        Action   = ["sqs:SendMessage", "sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"]
        Resource = "*"
      },
      {
        Effect   = "Allow"
        Action   = ["ses:SendEmail", "ses:SendRawEmail", "ses:SendTemplatedEmail"]
        Resource = "*"
      },
      {
        Effect   = "Allow"
        Action   = ["cognito-idp:AdminGetUser", "cognito-idp:AdminUpdateUserAttributes", "cognito-idp:AdminCreateUser", "cognito-idp:AdminDisableUser"]
        Resource = "*"
      },
      {
        Effect   = "Allow"
        Action   = ["secretsmanager:GetSecretValue"]
        Resource = "*"
      }
    ]
  })
}

locals {
  common_env = {
    DB_HOST             = var.db_host
    DB_NAME             = var.db_name
    DB_USERNAME         = var.db_username
    DB_PASSWORD         = var.db_password
    COGNITO_USER_POOL_ID = var.cognito_user_pool_id
    DOCUMENT_BUCKET     = var.document_bucket
    NOTIFICATION_QUEUE_URL = var.notification_queue_url
    SES_FROM_EMAIL      = var.ses_from_email
    NODE_ENV            = "production"
  }

  functions = {
    employees    = { handler = "handlers/employees/index.handler",  timeout = 30,  memory = 256 }
    leave        = { handler = "handlers/leave/index.handler",      timeout = 30,  memory = 256 }
    payroll      = { handler = "handlers/payroll/index.handler",    timeout = 300, memory = 512 }
    benefits     = { handler = "handlers/benefits/index.handler",   timeout = 30,  memory = 256 }
    performance  = { handler = "handlers/performance/index.handler",timeout = 30,  memory = 256 }
    compliance   = { handler = "handlers/compliance/index.handler", timeout = 120, memory = 512 }
    onboarding   = { handler = "handlers/onboarding/index.handler", timeout = 60,  memory = 256 }
    documents    = { handler = "handlers/documents/index.handler",  timeout = 60,  memory = 256 }
    timetracking = { handler = "handlers/timetracking/index.handler",timeout = 30, memory = 256 }
    announcements = { handler = "handlers/announcements/index.handler",timeout = 30,memory = 256 }
    # Automation functions
    payroll_run     = { handler = "automation/payrollRun.handler",     timeout = 900, memory = 512 }
    leave_balances  = { handler = "automation/leaveBalances.handler",  timeout = 120, memory = 256 }
    review_cycle    = { handler = "automation/reviewCycle.handler",    timeout = 120, memory = 256 }
    compliance_report = { handler = "automation/complianceReport.handler", timeout = 300, memory = 512 }
    document_expiry = { handler = "automation/documentExpiry.handler", timeout = 120, memory = 256 }
    notification_processor = { handler = "automation/notificationProcessor.handler", timeout = 300, memory = 256 }
    # Step Function task handlers
    sf_create_accounts  = { handler = "workflows/createAccounts.handler",  timeout = 60,  memory = 256 }
    sf_setup_benefits   = { handler = "workflows/setupBenefits.handler",   timeout = 60,  memory = 256 }
    sf_assign_equipment = { handler = "workflows/assignEquipment.handler", timeout = 60,  memory = 256 }
    sf_send_welcome     = { handler = "workflows/sendWelcome.handler",     timeout = 60,  memory = 256 }
    sf_offboard_revoke  = { handler = "workflows/offboardRevoke.handler",  timeout = 60,  memory = 256 }
    sf_offboard_payroll = { handler = "workflows/offboardPayroll.handler", timeout = 60,  memory = 256 }
    sf_offboard_archive = { handler = "workflows/offboardArchive.handler", timeout = 60,  memory = 256 }
  }
}

resource "aws_lambda_function" "functions" {
  for_each = local.functions

  function_name = "${var.project}-${var.environment}-${each.key}"
  role          = aws_iam_role.lambda.arn
  handler       = each.value.handler
  runtime       = "nodejs20.x"
  timeout       = each.value.timeout
  memory_size   = each.value.memory
  filename      = "${path.module}/placeholder.zip"

  vpc_config {
    subnet_ids         = var.private_subnet_ids
    security_group_ids = [aws_security_group.lambda.id]
  }

  environment {
    variables = local.common_env
  }

  lifecycle {
    ignore_changes = [filename, source_code_hash]
  }

  tags = { Name = "${var.project}-${var.environment}-${each.key}" }
}

resource "aws_security_group" "lambda" {
  name        = "${var.project}-${var.environment}-lambda-sg"
  description = "Lambda security group"
  vpc_id      = var.vpc_id

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_cloudwatch_log_group" "functions" {
  for_each          = local.functions
  name              = "/aws/lambda/${var.project}-${var.environment}-${each.key}"
  retention_in_days = 30
}

output "invoke_arns" {
  value = { for k, v in aws_lambda_function.functions : k => v.invoke_arn }
}
output "function_arns" {
  value = { for k, v in aws_lambda_function.functions : k => v.arn }
}
output "function_names" {
  value = { for k, v in aws_lambda_function.functions : k => v.function_name }
}
