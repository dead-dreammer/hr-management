resource "aws_sqs_queue" "notifications_dlq" {
  name                       = "${var.project}-${var.environment}-notifications-dlq"
  message_retention_seconds  = 1209600  # 14 days
}

resource "aws_sqs_queue" "notifications" {
  name                       = "${var.project}-${var.environment}-notifications"
  visibility_timeout_seconds = 300
  message_retention_seconds  = 86400
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.notifications_dlq.arn
    maxReceiveCount     = 3
  })
}

resource "aws_sqs_queue" "payroll_dlq" {
  name                      = "${var.project}-${var.environment}-payroll-dlq"
  message_retention_seconds = 1209600
}

resource "aws_sqs_queue" "payroll" {
  name                       = "${var.project}-${var.environment}-payroll"
  visibility_timeout_seconds = 900
  message_retention_seconds  = 86400
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.payroll_dlq.arn
    maxReceiveCount     = 2
  })
}

output "notification_queue_url" { value = aws_sqs_queue.notifications.url }
output "notification_queue_arn" { value = aws_sqs_queue.notifications.arn }
output "payroll_queue_url"      { value = aws_sqs_queue.payroll.url }
output "payroll_queue_arn"      { value = aws_sqs_queue.payroll.arn }
