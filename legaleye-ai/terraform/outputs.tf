output "assets_bucket_name" {
  value       = aws_s3_bucket.legaleye_assets.id
  description = "Name of the S3 bucket created for LegalEye assets"
}
