---
name: web-app-security
description: "Use when designing, building or hardening a web app or API so it meets a current security baseline before release: access control, configuration, supply chain, crypto, injection, secure design, authentication, integrity, logging and alerting, error handling (OWASP Top 10:2025). Gives a build-time checklist, the mistakes apps written by coding agents make most (authorization only in the UI, open backend-as-a-service tables, secrets in the client bundle, invented package names), and a pre-release gate. Not for reviewing a specific diff for vulnerabilities (use the built-in security-review), end-to-end tests of the app (e2e-testing) nor the design of agents that read untrusted content (agent-patterns)."
---

Version 0.2 · Updated 2026-12-08 · Status: active · Next review: 2027-03-08

# Web app security baseline (OWASP Top 10:2025)

## How to use
- **While designing**: walk through A06 (secure design) and A01 (access control) first. Most serious flaws are design flaws.
- **While building**: apply the "Do" column of each risk as you write the feature.
- **Before release**: run the gate at the end. Every line must be "done" or "not applicable, because…".

## The ten risks and what to do

| # | Risk | What it is | Do |
|---|---|---|---|
| A01 | **Broken access control** (now includes SSRF) | Users act beyond their rights: changing an ID in a URL, calling an unprotected API, tampering with a token, permissive CORS, the server fetching attacker-chosen URLs | Deny by default except public resources. Enforce access in one trusted server-side layer and reuse it. Check **ownership of each record**, not just "is logged in". Keep CORS minimal. Rate-limit APIs. Log access failures and alert on repeats. Write access-control cases into the automated tests. |
| A02 | **Security misconfiguration** (up from #5) | Default accounts, unused features, verbose errors, missing security headers, open cloud storage | Automated, repeatable hardening; same config in every environment with **different credentials per environment**. Ship nothing unused (samples, debug routes). Send security headers. Review storage/bucket permissions. Never show stack traces to users. Prefer short-lived or federated credentials to static secrets. |
| A03 | **Software supply chain failures** (new) | A weakness anywhere in dependencies, build system or CI/CD | Keep an SBOM, transitive dependencies included. Monitor CVE/OSV feeds for your components. Install only from trusted registries; prefer signed packages; **remove unused dependencies**. Lock down CI/CD, separate duties, roll out in stages. Package-manager settings: see below. |
| A04 | **Cryptographic failures** | Weak or missing crypto, leaked keys, sensitive data exposed | Don't store sensitive data you don't need. TLS 1.2+ everywhere with HSTS; encrypt sensitive data at rest. Hash passwords with Argon2id (first choice), scrypt, or PBKDF2 where FIPS is required; bcrypt only in legacy systems. Use vetted libraries and authenticated encryption; never MD5/SHA-1 for security. Keep keys in a secrets manager, never in code. |
| A05 | **Injection** (SQL, commands, XSS…) | Untrusted input executed by an interpreter | **Parameterized queries** or a safe ORM, always. Positive (allow-list) server-side validation. Escape what remains with the interpreter's own rules. Never take table or column names from users. Add static and dynamic scanning to CI. |
| A06 | **Insecure design** | Missing controls or business-logic flaws by design | Threat-model critical flows (sign-up, login, payments, permissions). Reuse paved-road secure components. Put security requirements in user stories and write **misuse-case tests**. Separate tiers and tenants by design. |
| A07 | **Authentication failures** | Accepting the wrong user: credential stuffing, weak passwords, no MFA, bad sessions | Offer or enforce **MFA**, with a phishing-resistant option (passkeys). Block breached and common passwords. Follow NIST 800-63B revision 4 (2025): at least 15 characters when the password is the only factor, 8 with MFA; accept 64 or more; no composition rules, no forced periodic change. Prefer a proven auth provider or the framework's hardened session manager; invalidate sessions on logout and timeout. |
| A08 | **Software or data integrity failures** | Trusting unverified code or data: unsigned updates, third-party scripts, unsafe deserialization | Verify signatures on updates and artifacts. Use trusted registries or a vetted mirror. Review code and config changes; restrict who can change the pipeline. Never deserialize untrusted data without integrity checks. |
| A09 | **Security logging & alerting failures** | Attacks go unnoticed | Log login failures, access-control failures and validation failures with user context, in a machine-readable, tamper-resistant format. Define **alerts** and a short incident playbook, not just logs. |
| A10 | **Mishandling of exceptional conditions** (new) | Fail-open, crashes, leaked error details, half-finished transactions | Handle errors where they happen, with a global handler as backup. **Fail closed** and roll back whole transactions. Set rate limits, quotas and resource limits. Show users no internals (stack traces, queries, identifiers); what the message should say instead is in `ui-states-feedback`. Stress-test. |

## Where apps written by coding agents fail
An agent builds what the prompt describes, and a prompt describes the screen. The server-side half of each control is what gets left out, and the app still demos perfectly. Check these four by hand; they are the ones behind the public leaks of AI-built apps.

1. **Authorization lives in every server entry point, not in the page.** Hiding a button or guarding a route protects nothing: each API route, server action and RPC re-checks who is calling and whether they own the record, and returns only the fields the caller may see.
2. **Backend-as-a-service tables (Supabase, Firebase and the like) are an API the browser calls directly.** Every table reachable from the client needs its grant, row-level security turned on and a policy, as one unit; a table with security on and no policy, or a policy and security off, is a finding. The public key is an identifier, not a secret; the service key never leaves the server. Never authorize on metadata the user can edit.
3. **Anything with a public environment prefix is meant for the browser** (`NEXT_PUBLIC_`, `VITE_` and so on): the build inlines it into any client code that references it, so a secret must never carry that prefix. Search the built bundle for keys before release, not just the repo.
4. **Check that each package the agent adds exists and is established** before installing it. Models invent plausible package names at a measurable rate, and attackers register them. Look at the registry page (age, downloads, repository) for every new dependency in the diff.

And one about the process: a person reads and understands the security-relevant code before it ships. OWASP's 2025 edition lists misplaced trust in AI-generated code among the risks to watch next.

### Package-manager settings (A03)
The 2025 npm worms spread through fresh releases and install scripts, and package managers answered with settings. Turn them on rather than trusting the defaults of the version you happen to have:
- Install **from the lockfile only** in CI (`npm ci`, `pnpm install --frozen-lockfile`).
- **Wait before taking a fresh release** (a minimum release age of a day or more: `minimumReleaseAge` in pnpm, `min-release-age` in npm; Dependabot and Renovate have the same for update PRs). Security fixes are the exception.
- **Run dependency install scripts only from an allow-list**, and block dependencies that point to a git URL or a tarball.
Recent pnpm and npm majors make several of these the default; check which version runs in CI.

## Pre-release gate
1. Every server entry point (route, server action, RPC) has its own authorization check, including record ownership; every client-reachable table has row-level security on **and** a policy (A01).
2. No secrets in the repo, the **built** client bundle or logs; each environment has its own credentials (A02, A04).
3. Dependency audit is clean or each finding is accepted in writing; unused packages removed; CI installs from the lockfile with a release-age wait and install scripts allow-listed; every dependency added by an agent was checked on the registry (A03).
4. All database access is parameterized; user input is validated server-side (A05).
5. A threat model exists for sign-up, login, payments and permissions, with at least one misuse-case test each (A06).
6. MFA available with a phishing-resistant option, breached passwords blocked, sessions expire and are revoked on logout (A07).
7. No third-party script loaded without integrity checking or a strict CSP, meaning nonce- or hash-based rather than a host allow-list (A08).
8. Security events are logged and at least one alert fires on repeated auth or access failures (A09).
9. Errors fail closed, roll back, and never show internals to users (A10).
10. A person has read the authentication, authorization and payment code the agent wrote.

## Success criterion
All ten gate lines are "done" or "not applicable" with a written reason.

## Out of scope
- Reviewing a specific diff or PR for vulnerabilities: use the built-in `security-review`.
- How to test the app end to end: see `e2e-testing`.
- Security of LLM features (prompt injection, what an agent with tools may reach): the design rule is in `agent-patterns`. For a checklist, OWASP publishes separate Top 10 lists for LLM applications and for agentic applications.
- Sign-in form details (autofill, passkey prompts, paste): `forms-ux`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
