# Explainer hosting: Cloud Run behind IAP

Terraform for the explainer's own resources only (6): a service account that can only
write logs, the IAP service agent, the Cloud Run service with IAP on, the invoker
binding for IAP, and IAP access for the company domain. Nothing else in the project is
managed or touched. EU regions only.

Three locks: only IAP calls the service; IAP lets in company accounts only; the app
shows the site to the named viewers and a friendly "no access" page to everyone else
(name and contact from `site.json`).

## Steps (each one is a cloud write: agree on it first)

1. Build the image from the site folder:

   ```bash
   gcloud builds submit <site-folder> --project=<project> --billing-project=<project> --region=europe-west1 --tag=europe-west1-docker.pkg.dev/<project>/<repo>/<service-name>:<yyyymmdd-hhmm>
   ```

2. Copy `site.auto.tfvars.example` to `site.auto.tfvars` and fill it in (image tag
   included). Copy `viewers.auto.tfvars.example` to `viewers.auto.tfvars` and put the
   list in it.

3. Plan, read the plan, apply:

   ```bash
   terraform -chdir=infra/terraform init
   terraform -chdir=infra/terraform plan -out=explainer.tfplan
   terraform -chdir=infra/terraform apply explainer.tfplan
   ```

New version of the site = steps 1 and 3 with a new tag. New viewer = edit
`viewers.auto.tfvars`, then step 3. Remove everything: `terraform destroy`.

## Keep on this machine only

`viewers.auto.tfvars`, `site.auto.tfvars`, the state and the plan file hold addresses
and project details. `.gitignore` here keeps them out of commits.
