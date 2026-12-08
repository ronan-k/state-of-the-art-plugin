variable "project_id" {
  description = "Project that hosts the explainer."
  type        = string
}

variable "project_number" {
  description = "Number of that project (used for the IAP service agent and the IAP audience)."
  type        = string
}

variable "region" {
  description = "EU only."
  type        = string
  default     = "europe-west1"
  validation {
    condition     = startswith(var.region, "europe-")
    error_message = "The explainer stays in the EU."
  }
}

variable "service_name" {
  description = "Cloud Run service name, for example expense-helper-explainer."
  type        = string
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,47}[a-z0-9]$", var.service_name))
    error_message = "Lower case letters, digits and dashes, 3 to 49 characters."
  }
}

variable "service_account_id" {
  description = "Service account id that runs the site (6 to 30 characters)."
  type        = string
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{4,28}[a-z0-9]$", var.service_account_id))
    error_message = "Lower case letters, digits and dashes, 6 to 30 characters."
  }
}

variable "display_name" {
  description = "Human name, for example \"Expense Helper Explainer\"."
  type        = string
}

variable "image" {
  description = "Container image, built from the site folder with Cloud Build (see README.md)."
  type        = string
}

variable "access_domain" {
  description = "First lock (IAP): only accounts of this Google Workspace domain can sign in."
  type        = string
  default     = "devoteam.com"
}

variable "viewers" {
  description = "Second lock (in the app): the only people who see the site. Everyone else of the domain gets the 'no access' page."
  type        = list(string)
  validation {
    condition     = length(var.viewers) > 0 && alltrue([for v in var.viewers : endswith(lower(v), "@${lower(var.access_domain)}")])
    error_message = "Viewers must be named addresses of the access domain."
  }
}
