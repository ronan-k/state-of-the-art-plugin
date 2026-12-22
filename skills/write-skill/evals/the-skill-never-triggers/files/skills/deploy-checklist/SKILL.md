---
name: deploy-checklist
description: "Use when about to deploy the booking platform to production, or asked \"can I ship this?\", \"is it safe to deploy?\": the checks to pass before and after a release, in order. Not for writing the release notes (pr-description)."
---

# Deploy checklist

## 1. Before
1. The release branch is green on CI and has one approval.
2. Announce in the team channel with the list of changes.
3. If the release contains a migration, take a backup of the production database first.
4. Feature switches for unfinished work are off.

## 2. Deploy
Run `make deploy ENV=production` from the release branch. Do not deploy from a laptop branch.

## 3. After
1. Open the booking page and make one test booking with the test customer.
2. Watch the error dashboard for ten minutes.
3. If the error rate doubles, roll back with `make rollback ENV=production` and say so in the channel.

## Out of scope
- Writing the description of the pull request: `pr-description`.
