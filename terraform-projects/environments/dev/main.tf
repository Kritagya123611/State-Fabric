terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {}

variable "tenant_name" {
  type        = string
  description = "The name of the new data team (e.g., 'fraud-detection-team')"
  default     = "kiet-demo-team"
}

# 2. The Pre-Made Storage Workspace
resource "aws_s3_bucket" "tenant_workspace" {
  bucket        = "statefabric-workspace-${var.tenant_name}-2026"
  force_destroy = true 
}

resource "aws_glue_catalog_database" "tenant_db" {
  name = "db_${replace(var.tenant_name, "-", "_")}"
}

resource "aws_iam_role" "developer_role" {
  name = "role-${var.tenant_name}-data-scientist"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = { Service = "sagemaker.amazonaws.com" }
    }]
  })
}

output "workspace_url" {
  value = aws_s3_bucket.tenant_workspace.bucket
}