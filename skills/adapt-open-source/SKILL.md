---
name: adapt-open-source
description: "Use when you must deliver a business application (CRM, helpdesk, booking, e-commerce, ERP, inventory, HR, invoicing) for a client by adapting an existing open-source platform instead of writing it from scratch: choosing the base by licence and fit, what each licence lets you sell, forking vs configuring vs plugin, the niche-and-outcome offer, white-label and multi-tenant limits, and wiring agents (API, webhooks, MCP) into the base. Not for choosing a database schema change (see database-migrations), for self-hosting and deployment of your own app, nor for building agent features from zero (see agent-patterns)."
---

Version 0.1 · Updated 2026-12-13 · Status: to verify · Next review: 2027-01-12

# Adapt an open-source base for a client

The value you sell is the integration, the niche fit, the agent layer, and the maintenance. The base is a commodity. So pick the base for what you may do with it, then for fit, then for polish.

## 1. Licence decides first
Read the actual licence file and any `ee/`, `enterprise/` or commercial folder before anything else. Then place the base in one row:

| Licence family | What you may sell | Watch out |
|---|---|---|
| MIT, BSD, Apache-2.0 | Customised, closed-source, resold, white-label | Keep notices; Apache asks you to mark changes |
| LGPL | Closed apps that link to it; changes to the library itself stay open | Modules that patch the core count as changes |
| GPL | A project delivered to one client with sources handed over | Distributing a modified copy means giving its sources |
| AGPL | The same, even when you only host it: users of a modified network service can ask for the sources | A closed multi-client SaaS built on it is exposed; selling bespoke projects with sources is fine |
| Open-core (free core + commercial `ee/` folder) | The free core only | Features such as SSO, white-label, audit logs may be paid: never ship them without a licence |
| Source-available (BSL and similar) | Only what the grant allows, often not as a competing service | Not open source: read the grant, note the date it converts |

Decision rule: a closed product you host for many clients needs a permissive base. A bespoke project per client can use any family if the client gets the sources and you accept it. When two sources disagree on a project's licence, the repository file wins; write the answer in the proposal.
Not legal advice: for a contract with money at stake, get a lawyer to read the licence.

## 2. Pick the base
Shortlist two or three, then score each on facts you can check in an afternoon:
1. **Maintained:** commits and releases in the last three months, issues answered, more than one maintainer.
2. **Fit:** how much of the client's flow works with configuration only. Aim for 70% or more; below 50% choose another base or build.
3. **Size you can hold:** a small codebase an agent can read in a session beats a huge one. Prefer one stack your team (and agents) already use.
4. **Extension points:** a REST or GraphQL API, webhooks, a plugin system, and ideally an MCP server or agent instructions in the repo. Without them you will fork and pay for every upgrade.
5. **Multi-tenancy:** if you plan one instance for many clients, check it exists in the free version; often it is paid or missing. Otherwise run one instance per client.
6. **Agent-readiness:** a repo with agent instruction files and an MCP server lets your coding agents and your clients' agents work from day one.

## 3. Fork, configure or extend
- **Configure first:** fields, pipelines, roles, templates, workflows. Cheapest, survives upgrades.
- **Extend through the plugin or API layer** second: keeps you on upstream.
- **Fork** last, and keep the fork thin: a short list of patches in one folder, a script that rebases on upstream, a test that fails when a patch stops applying. Upstream gets a regular merge, not a yearly rescue.
- Never edit what a security update may overwrite without a note in the patch list.

## 4. The offer
- **One niche per offer**, one profession and one job, not "a CRM for everyone". Support cost drops and you reuse the same template and playbooks.
- **Sell the outcome** (faster lead reply, fewer missed appointments, one inbox), not the stack. The base's name is a detail in the contract.
- Price on the value of the outcome, with setup, hosting and maintenance as separate lines. Hosting cost per client is small; do not price on it.
- Keep a **template repository per niche**: configured base, seed data, the agent layer, a deployment recipe, a restore test.
- Say plainly in the proposal which parts are open source and under which licence, and who owns the client's data.

## 5. Add the agent layer
- Use the base's API or MCP server; agents act through it, not through the database.
- Give agents the smallest scope that works, a log of what they did, and approval for anything sent outside or deleted (see `agent-patterns`, `agent-ux`).
- Test with a sandbox instance and seeded data before connecting a client's real data.
- If the base has no MCP, a thin wrapper around its API is usually a day's work; keep it in your template.

## 6. Before you hand over
Backups and a restore you have actually run, upgrade path written down, secrets out of the repo, personal-data duties named (retention, access, deletion; sector rules for health or finance), and a named person who answers when it breaks. For the security baseline see `web-app-security`.

## Success criterion
For a given client brief you can show: the chosen base and its licence row, why it was preferred over two others, the share of the flow met by configuration, the list of patches (if any), what may be resold and what may not, and a restore test that passed.

## Out of scope
- Schema changes on a live app: `database-migrations`.
- Designing LLM features and agent architecture from zero: `agent-patterns`.
- Hosting and deployment of the result: not covered here (domain 9).
- The sales process itself and customer acquisition: not covered (domain 16).

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
