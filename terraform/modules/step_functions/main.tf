data "aws_iam_policy_document" "sfn_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["states.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "sfn" {
  name               = "${var.project}-${var.environment}-sfn-role"
  assume_role_policy = data.aws_iam_policy_document.sfn_assume_role.json
}

resource "aws_iam_role_policy" "sfn" {
  name = "${var.project}-${var.environment}-sfn-policy"
  role = aws_iam_role.sfn.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["lambda:InvokeFunction"]
      Resource = values(var.lambda_arns)
    }, {
      Effect   = "Allow"
      Action   = ["logs:CreateLogDelivery", "logs:GetLogDelivery", "logs:UpdateLogDelivery", "logs:DeleteLogDelivery", "logs:ListLogDeliveries", "logs:PutResourcePolicy", "logs:DescribeResourcePolicies", "logs:DescribeLogGroups"]
      Resource = "*"
    }]
  })
}

resource "aws_sfn_state_machine" "onboarding" {
  name     = "${var.project}-${var.environment}-onboarding"
  role_arn = aws_iam_role.sfn.arn

  definition = jsonencode({
    Comment = "Employee onboarding workflow"
    StartAt = "CreateSystemAccounts"
    States = {
      CreateSystemAccounts = {
        Type     = "Task"
        Resource = var.lambda_arns["sf_create_accounts"]
        Next     = "SetupBenefits"
        Retry = [{
          ErrorEquals     = ["States.TaskFailed"]
          IntervalSeconds = 30
          MaxAttempts     = 3
          BackoffRate     = 2
        }]
        Catch = [{
          ErrorEquals = ["States.ALL"]
          Next        = "OnboardingFailed"
          ResultPath  = "$.error"
        }]
      }
      SetupBenefits = {
        Type     = "Task"
        Resource = var.lambda_arns["sf_setup_benefits"]
        Next     = "AssignEquipment"
        Retry = [{
          ErrorEquals     = ["States.TaskFailed"]
          IntervalSeconds = 30
          MaxAttempts     = 3
          BackoffRate     = 2
        }]
        Catch = [{
          ErrorEquals = ["States.ALL"]
          Next        = "OnboardingFailed"
          ResultPath  = "$.error"
        }]
      }
      AssignEquipment = {
        Type     = "Task"
        Resource = var.lambda_arns["sf_assign_equipment"]
        Next     = "SendWelcomeEmail"
        Retry = [{
          ErrorEquals     = ["States.TaskFailed"]
          IntervalSeconds = 30
          MaxAttempts     = 2
          BackoffRate     = 2
        }]
        Catch = [{
          ErrorEquals = ["States.ALL"]
          Next        = "OnboardingFailed"
          ResultPath  = "$.error"
        }]
      }
      SendWelcomeEmail = {
        Type     = "Task"
        Resource = var.lambda_arns["sf_send_welcome"]
        Next     = "OnboardingComplete"
        Retry = [{
          ErrorEquals     = ["States.TaskFailed"]
          IntervalSeconds = 10
          MaxAttempts     = 3
          BackoffRate     = 1.5
        }]
      }
      OnboardingComplete = {
        Type   = "Succeed"
      }
      OnboardingFailed = {
        Type  = "Fail"
        Error = "OnboardingFailed"
        Cause = "One or more onboarding steps failed"
      }
    }
  })

  logging_configuration {
    log_destination        = "${aws_cloudwatch_log_group.sfn.arn}:*"
    include_execution_data = true
    level                  = "ERROR"
  }
}

resource "aws_sfn_state_machine" "offboarding" {
  name     = "${var.project}-${var.environment}-offboarding"
  role_arn = aws_iam_role.sfn.arn

  definition = jsonencode({
    Comment = "Employee offboarding workflow"
    StartAt = "RevokeAccess"
    States = {
      RevokeAccess = {
        Type     = "Task"
        Resource = var.lambda_arns["sf_offboard_revoke"]
        Next     = "FinalPayroll"
        Retry = [{
          ErrorEquals     = ["States.TaskFailed"]
          IntervalSeconds = 10
          MaxAttempts     = 3
          BackoffRate     = 2
        }]
      }
      FinalPayroll = {
        Type     = "Task"
        Resource = var.lambda_arns["sf_offboard_payroll"]
        Next     = "ArchiveRecords"
        Retry = [{
          ErrorEquals     = ["States.TaskFailed"]
          IntervalSeconds = 30
          MaxAttempts     = 2
          BackoffRate     = 2
        }]
      }
      ArchiveRecords = {
        Type     = "Task"
        Resource = var.lambda_arns["sf_offboard_archive"]
        Next     = "OffboardingComplete"
      }
      OffboardingComplete = {
        Type = "Succeed"
      }
    }
  })

  logging_configuration {
    log_destination        = "${aws_cloudwatch_log_group.sfn.arn}:*"
    include_execution_data = true
    level                  = "ERROR"
  }
}

resource "aws_cloudwatch_log_group" "sfn" {
  name              = "/aws/states/${var.project}-${var.environment}"
  retention_in_days = 30
}

output "state_machine_arns" {
  value = {
    onboarding   = aws_sfn_state_machine.onboarding.arn
    offboarding  = aws_sfn_state_machine.offboarding.arn
  }
}
