data "aws_iam_policy_document" "scheduler_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["scheduler.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "scheduler" {
  name               = "${var.project}-${var.environment}-scheduler-role"
  assume_role_policy = data.aws_iam_policy_document.scheduler_assume_role.json
}

resource "aws_iam_role_policy" "scheduler" {
  name = "${var.project}-${var.environment}-scheduler-policy"
  role = aws_iam_role.scheduler.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["lambda:InvokeFunction"]
        Resource = values(var.lambda_arns)
      },
      {
        Effect   = "Allow"
        Action   = ["states:StartExecution"]
        Resource = values(var.step_function_arns)
      }
    ]
  })
}

# Monthly payroll run — 25th of each month at 01:00 SAST (23:00 UTC previous day)
resource "aws_scheduler_schedule" "payroll_run" {
  name       = "${var.project}-${var.environment}-payroll-run"
  group_name = "default"

  flexible_time_window { mode = "OFF" }

  schedule_expression          = "cron(0 23 24 * ? *)"
  schedule_expression_timezone = "UTC"

  target {
    arn      = var.lambda_arns["payroll_run"]
    role_arn = aws_iam_role.scheduler.arn
    input    = jsonencode({ source = "scheduler", action = "monthly_payroll_run" })
  }
}

# Annual leave balance reset — 1 Jan at 00:01 SAST
resource "aws_scheduler_schedule" "leave_balance_reset" {
  name       = "${var.project}-${var.environment}-leave-balance-reset"
  group_name = "default"

  flexible_time_window { mode = "OFF" }
  schedule_expression          = "cron(1 22 31 12 ? *)"
  schedule_expression_timezone = "UTC"

  target {
    arn      = var.lambda_arns["leave_balances"]
    role_arn = aws_iam_role.scheduler.arn
    input    = jsonencode({ source = "scheduler", action = "annual_leave_reset" })
  }
}

# Quarterly performance review cycle — 1st of Jan, Apr, Jul, Oct
resource "aws_scheduler_schedule" "performance_review" {
  name       = "${var.project}-${var.environment}-performance-review"
  group_name = "default"

  flexible_time_window { mode = "OFF" }
  schedule_expression          = "cron(0 6 1 1,4,7,10 ? *)"
  schedule_expression_timezone = "UTC"

  target {
    arn      = var.lambda_arns["review_cycle"]
    role_arn = aws_iam_role.scheduler.arn
    input    = jsonencode({ source = "scheduler", action = "start_review_cycle" })
  }
}

# Monthly compliance report — 1st of each month
resource "aws_scheduler_schedule" "compliance_report" {
  name       = "${var.project}-${var.environment}-compliance-report"
  group_name = "default"

  flexible_time_window { mode = "OFF" }
  schedule_expression          = "cron(0 5 1 * ? *)"
  schedule_expression_timezone = "UTC"

  target {
    arn      = var.lambda_arns["compliance_report"]
    role_arn = aws_iam_role.scheduler.arn
    input    = jsonencode({ source = "scheduler", action = "generate_compliance_report" })
  }
}

# Daily document expiry check — every day at 07:00 SAST
resource "aws_scheduler_schedule" "document_expiry" {
  name       = "${var.project}-${var.environment}-document-expiry"
  group_name = "default"

  flexible_time_window { mode = "OFF" }
  schedule_expression          = "cron(0 5 * * ? *)"
  schedule_expression_timezone = "UTC"

  target {
    arn      = var.lambda_arns["document_expiry"]
    role_arn = aws_iam_role.scheduler.arn
    input    = jsonencode({ source = "scheduler", action = "check_document_expiry" })
  }
}

# Leave accrual — every month on the 1st (monthly accrual)
resource "aws_scheduler_schedule" "leave_accrual" {
  name       = "${var.project}-${var.environment}-leave-accrual"
  group_name = "default"

  flexible_time_window { mode = "OFF" }
  schedule_expression          = "cron(0 22 1 * ? *)"
  schedule_expression_timezone = "UTC"

  target {
    arn      = var.lambda_arns["leave_balances"]
    role_arn = aws_iam_role.scheduler.arn
    input    = jsonencode({ source = "scheduler", action = "monthly_accrual" })
  }
}

# Lambda permissions for EventBridge Scheduler
resource "aws_lambda_permission" "scheduler" {
  for_each = {
    payroll_run       = var.lambda_arns["payroll_run"]
    leave_balances    = var.lambda_arns["leave_balances"]
    review_cycle      = var.lambda_arns["review_cycle"]
    compliance_report = var.lambda_arns["compliance_report"]
    document_expiry   = var.lambda_arns["document_expiry"]
  }

  statement_id  = "AllowScheduler-${each.key}"
  action        = "lambda:InvokeFunction"
  function_name = each.value
  principal     = "scheduler.amazonaws.com"
  source_arn    = aws_iam_role.scheduler.arn
}
