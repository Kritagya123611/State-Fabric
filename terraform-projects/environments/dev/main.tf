# 1. Configure the AWS Provider
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# Terraform automatically grabs the AWS keys from your Node .env file!
provider "aws" {
  # Region is also pulled from AWS_REGION in your .env
}

# 2. Create an S3 Bucket for the Data Scientists (Data Lake)
resource "aws_s3_bucket" "data_lake" {
  # S3 bucket names must be globally unique across all of AWS
  bucket = "statefabric-data-lake-kiet-demo-2026"
}

# 3. Output the result so we know it worked
output "s3_bucket_name" {
  value       = aws_s3_bucket.data_lake.bucket
  description = "The name of the provisioned Data Lake bucket"
}