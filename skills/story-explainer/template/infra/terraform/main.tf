# ------------------------------------------------------------------ service account
# The site is static: it reads no data. Its account can only write logs.

resource "google_service_account" "explainer" {
  account_id   = var.service_account_id
  display_name = var.display_name
  description  = "Runs ${var.display_name} (Cloud Run behind IAP). No data access."
}

resource "google_project_iam_member" "explainer_logs" {
  project = var.project_id
  role    = "roles/logging.logWriter"
  member  = google_service_account.explainer.member
}

# ------------------------------------------------------------------ Cloud Run behind IAP

locals {
  service_name = var.service_name
  # Audience of the IAP-signed header for a Cloud Run service with IAP on it.
  iap_audience = "/projects/${var.project_number}/locations/${var.region}/services/${local.service_name}"
}

# The IAP service agent must exist before it can be allowed to call the service.
resource "google_project_service_identity" "iap" {
  provider = google-beta
  project  = var.project_id
  service  = "iap.googleapis.com"
}

resource "google_cloud_run_v2_service" "explainer" {
  provider            = google-beta
  name                = local.service_name
  description         = var.display_name
  location            = var.region
  ingress             = "INGRESS_TRAFFIC_ALL"
  launch_stage        = "BETA"
  iap_enabled         = true
  deletion_protection = false

  template {
    service_account = google_service_account.explainer.email
    scaling {
      min_instance_count = 0
      max_instance_count = 2
    }
    containers {
      image = var.image
      resources {
        limits = {
          cpu    = "1"
          memory = "256Mi"
        }
        cpu_idle = true
      }
      env {
        name  = "EXPLAINER_VIEWERS"
        value = join(",", var.viewers)
      }
      env {
        name  = "EXPLAINER_IAP_AUDIENCE"
        value = local.iap_audience
      }
      startup_probe {
        http_get {
          path = "/healthz"
        }
      }
    }
  }
}

# Lock 0: only IAP may call the service. Nobody reaches it directly.
resource "google_cloud_run_v2_service_iam_member" "iap_invoker" {
  provider   = google-beta
  depends_on = [google_project_service_identity.iap]
  name       = google_cloud_run_v2_service.explainer.name
  location   = var.region
  role       = "roles/run.invoker"
  member     = "serviceAccount:service-${var.project_number}@gcp-sa-iap.iam.gserviceaccount.com"
}

# Lock 1: IAP lets in signed-in accounts of the company domain only.
# Lock 2 is in the app: the named viewers. A company account that is not on the
# list gets the friendly "no access" page instead of Google's error page.
resource "google_iap_web_cloud_run_service_iam_member" "domain" {
  provider               = google-beta
  project                = var.project_id
  location               = var.region
  cloud_run_service_name = google_cloud_run_v2_service.explainer.name
  role                   = "roles/iap.httpsResourceAccessor"
  member                 = "domain:${var.access_domain}"
}

output "url" {
  value = google_cloud_run_v2_service.explainer.uri
}
