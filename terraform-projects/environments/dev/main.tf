# 1. Configure the AWS Provider
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
}

resource "aws_s3_bucket" "data_lake" {
  bucket = "statefabric-data-lake-kiet-demo-2026"
}

output "s3_bucket_name" {
  value       = aws_s3_bucket.data_lake.bucket
  description = "The name of the provisioned Data Lake bucket"
}