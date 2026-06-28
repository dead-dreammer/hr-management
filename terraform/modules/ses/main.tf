resource "aws_ses_email_identity" "sender" {
  email = var.from_email
}

resource "aws_ses_configuration_set" "main" {
  name = "${var.project}-${var.environment}-config"

  delivery_options {
    tls_policy = "Require"
  }
}

output "ses_arn" { value = aws_ses_email_identity.sender.arn }
