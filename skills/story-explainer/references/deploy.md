# Private hosting: Cloud Run behind IAP

Every step here writes to a cloud project. Show the exact command and get an explicit
go from the user before each one: build, plan, apply. Never apply without a plan the
user has seen.

## What gets created (6 resources, all in Terraform)

| Resource | Why |
|---|---|
| Service account | Runs the site. It reads no data; it can only write logs |
| Role `logging.logWriter` for it | Its logs |
| IAP service agent (if missing) | IAP needs it to call the service |
| Cloud Run service with IAP on | The site. Scales to zero |
| Invoker binding for the IAP agent | Only IAP may call the service |
| IAP access for `domain:<company domain>` | Only signed-in company accounts get through |

## Three locks

1. **Cloud Run:** only IAP may call the service.
2. **IAP:** only signed-in accounts of the company domain. Others get Google's page.
3. **The app:** only the named viewers see the site. A company account not on the list
   gets a friendly "no access" page (name and contact from `site.json`, EN or FR from
   the browser). The app trusts only the identity header signed by IAP.

The server serves only the files it names (`index.html`, `engine.js`, `story.js`,
`i18n.js`, `site.json`, the PNGs in `assets/`). `.gcloudignore` and `.dockerignore`
send only those and the server to the build, so notes, drafts, recordings, tests and
Terraform never reach the image.

## Before the first deploy, ask

- Which GCP project (id and number)? It must be one the user may deploy to. EU region
  (`europe-west1` by default; the variables refuse non-EU regions).
- Artifact Registry repository for the image (for example `app-containers`).
- The viewer list (company addresses). It holds personal data: keep it in
  `infra/terraform/viewers.auto.tfvars` on the user's machine only, never in a commit,
  the story or a message.
- Who applies the Terraform, and where the state lives (local state by default).

## Steps

Run the server tests first, from the site folder:

```bash
uv run --no-project --with pytest --with google-auth --with requests python -m pytest server -q
```

1. **Build the image** (Cloud Build, EU). The tag is the date and time:

   ```bash
   gcloud builds submit <site-folder> --project=<project> --billing-project=<project> \
     --region=europe-west1 --tag=europe-west1-docker.pkg.dev/<project>/<repo>/<service-name>:<yyyymmdd-hhmm>
   ```

   `--billing-project` avoids a "service disabled" error when the default gcloud
   project is another one. It does not change the user's gcloud settings.

2. **Fill the variables:** copy `site.auto.tfvars.example` to `site.auto.tfvars`
   (project, number, names, image tag) and `viewers.auto.tfvars.example` to
   `viewers.auto.tfvars` (the list).

3. **Plan, show, apply:**

   ```bash
   terraform -chdir=<site-folder>/infra/terraform init
   terraform -chdir=<site-folder>/infra/terraform plan -out=explainer.tfplan
   terraform -chdir=<site-folder>/infra/terraform apply explainer.tfplan
   ```

4. **Check:** an anonymous call must be redirected to Google sign-in (HTTP 302), never
   reach the site. Then ask the user to open the URL with their account.

## Later

- New chapters: build a new image tag, put it in `site.auto.tfvars`, plan, apply.
- Add or remove a viewer: edit `viewers.auto.tfvars`, plan, apply. About a minute.
- Remove everything: `terraform destroy` (the image stays in Artifact Registry).

## Local test of the "no access" page

```bash
cd <site-folder>
set EXPLAINER_DEV_USER=someone.else@devoteam.com   # PowerShell: $env:EXPLAINER_DEV_USER = "..."
set EXPLAINER_VIEWERS=listed.person@devoteam.com
set PORT=8771
uv run --no-project --with google-auth --with requests python -m server.app
```

`EXPLAINER_DEV_USER` is ignored on Cloud Run (the server checks `K_SERVICE`), so it can
never open the site in production.
