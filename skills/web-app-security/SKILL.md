---
name: web-app-security
description: Use when designing, building or hardening a web app or API so it meets a current security baseline before release: access control, configuration, supply chain, crypto, injection, secure design, authentication, integrity, logging and alerting, error handling (OWASP Top 10:2025). Gives a build-time checklist and a pre-release gate. Not for reviewing a specific diff for vulnerabilities (use the built-in security-review) nor for testing strategy (see e2e-testing).
---

Version 0.1 · Updated 2026-12-05 · Status: active · Next review: 2027-03-05

# Web app security baseline (OWASP Top 10:2025)

## How to use
- **While designing**: walk through A06 (secure design) and A01 (access control) first. Most serious flaws are design flaws.
- **While building**: apply the "Do" column of each risk as you write the feature.
- **Before release**: run the gate at the end. Every line must be "done" or "not applicable, because…".

## The ten risks and what to do

| # | Risk | What it is | Do |
|---|---|---|---|
| A01 | **Broken access control** (now includes SSRF) | Users act beyond their rights: changing an ID in a URL, calling an unprotected API, tampering with a token, permissive CORS, the server fetching attacker-chosen URLs | Deny by default except public resources. Enforce access in one trusted server-side layer and reuse it. Check **ownership of each record**, not just "is logged in". Keep CORS minimal. Rate-limit APIs. Log access failures and alert on repeats. |
| A02 | **Security misconfiguration** (up from #5) | Default accounts, unused features, verbose errors, missing security headers, open cloud storage | Automated, repeatable hardening; same config in every environment with **different credentials per environment**. Ship nothing unused (samples, debug routes). Send security headers. Review storage/bucket permissions. Never show stack traces to users. |
| A03 | **Software supply chain failures** (new) | A weakness anywhere in dependencies, build system or CI/CD | Keep an SBOM, transitive dependencies included. Monitor CVE/OSV feeds for your components. Install only from trusted registries; prefer signed packages; **remove unused dependencies**. Lock down CI/CD, separate duties, roll out in stages. |
| A04 | **Cryptographic failures** | Weak or missing crypto, leaked keys, sensitive data exposed | Don't store sensitive data you don't need. TLS 1.2+ everywhere with HSTS; encrypt sensitive data at rest. Hash passwords with Argon2, scrypt or PBKDF2. Use vetted libraries and authenticated encryption; never MD5/SHA-1 for security. Keep keys in a secrets manager, never in code. |
| A05 | **Injection** (SQL, commands, XSS…) | Untrusted input executed by an interpreter | **Parameterized queries** or a safe ORM, always. Positive (allow-list) server-side validation. Escape what remains with the interpreter's own rules. Never take table or column names from users. Add static and dynamic scanning to CI. |
| A06 | **Insecure design** | Missing controls or business-logic flaws by design | Threat-model critical flows (sign-up, login, payments, permissions). Reuse paved-road secure components. Put security requirements in user stories and write **misuse-case tests**. Separate tiers and tenants by design. |
| A07 | **Authentication failures** | Accepting the wrong user: credential stuffing, weak passwords, no MFA, bad sessions | Offer or enforce **MFA**. Block breached and common passwords. Follow NIST 800-63B (no forced periodic rotation). Prefer a proven auth provider or the framework's hardened session manager; invalidate sessions on logout and timeout. |
| A08 | **Software or data integrity failures** | Trusting unverified code or data: unsigned updates, third-party scripts, unsafe deserialization | Verify signatures on updates and artifacts. Use trusted registries or a vetted mirror. Review code and config changes; restrict who can change the pipeline. Never deserialize untrusted data without integrity checks. |
| A09 | **Security logging and alerting failures** | Attacks go unnoticed | Log login failures, access-control failures and validation failures with user context, in a machine-readable, tamper-resistant format. Define **alerts** and a short incident playbook, not just logs. |
| A10 | **Mishandling of exceptional conditions** (new) | Fail-open, crashes, leaked error details, half-finished transactions | Handle errors where they happen, with a global handler as backup. **Fail closed** and roll back whole transactions. Set rate limits, quotas and resource limits. Show users generic errors only. Stress-test. |

## Pre-release gate
1. Every endpoint has a server-side authorization check, including record ownership (A01).
2. No secrets in the repo, the client bundle or logs; each environment has its own credentials (A02, A04).
3. Dependency audit is clean or each finding is accepted in writing; unused packages removed (A03).
4. All database access is parameterized; user input is validated server-side (A05).
5. A threat model exists for sign-up, login, payments and permissions, with at least one misuse-case test each (A06).
6. MFA available, breached passwords blocked, sessions expire and are revoked on logout (A07).
7. No third-party script loaded without integrity checking or a strict CSP (A08).
8. Security events are logged and at least one alert fires on repeated auth or access failures (A09).
9. Errors fail closed, roll back, and never show internals to users (A10).

## Success criterion
All nine gate lines are "done" or "not applicable" with a written reason.

## Out of scope
- Reviewing a specific diff or PR for vulnerabilities: use the built-in `security-review`.
- How to test the app end to end: see `e2e-testing`.
- Security of LLM features (prompt injection, tool permissions): see `agent-patterns` (human-in-the-loop, tool design); a dedicated skill is in the backlog.

