# Story explainer: infrastructure.
#
# Only the explainer's own resources live here. Everything that already exists
# in the project is NOT managed by this Terraform and is never touched by it.
#
# State is local (terraform.tfstate): if it is lost, the resources below can be
# re-imported.

terraform {
  required_version = ">= 1.6"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.20, < 8.0"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = ">= 6.20, < 8.0"
    }
  }
}

provider "google" {
  project               = var.project_id
  region                = var.region
  billing_project       = var.project_id
  user_project_override = true
}

provider "google-beta" {
  project               = var.project_id
  region                = var.region
  billing_project       = var.project_id
  user_project_override = true
}
