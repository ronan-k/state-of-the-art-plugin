---
name: claude-code-fundamentals
description: "Use to start with Claude Code or improve how you work with it day to day. Covers the learning order (questions about the code first, then edits), plan before code, the verification loop, context (CLAUDE.md, skills, MCP), permission modes and rewind, shortcuts, non-interactive mode, choosing the effort level, writing CLAUDE.md and skills for current models, and keeping token use low. Not for the visual quality of interfaces (anti-slop-ui), running many agents on one repo (parallel-agents), separating builder and evaluator (agent-harness) auditing an existing CLAUDE.md or skill (challenge-audit) nor building and testing one skill step by step (write-skill)."
---

Version 0.10 · Updated 2026-12-29 · Status: active · Next review: 2027-03-19

Commands, shortcuts and settings below were checked against the Claude Code documentation on 2026-12-07. The tool changes weekly: when a command here doesn't exist, trust the tool's own `/help`, not this page.

# Claude Code fundamentals

## 1. Learning order
1. **First, ask questions about the code** without changing anything. For example: how is this class used, why does this function have so many arguments (Claude then digs through git history), what did I ship this week. This is how new engineers get onboarded: technical onboarding dropped from about 2-3 weeks to 2-3 days.
2. **Only then, have it edit code.** Along the way you learn what the agent gets right on the first try and what needs guidance.

## 2. Plan before code
For any sizeable task, ask for a plan and approve it before any code: either in words ("think, propose a plan and wait for my approval") or with **plan mode**, one of the permission modes (section 6), in which the agent can read and search but not edit. This avoids getting a big feature that isn't the one you wanted.

Short phrases work too. For example "commit, push, PR": the agent works out the commit format from the history on its own.

## 3. Give the agent a way to check its work
This is the highest-leverage principle. As soon as the agent can see its result, it iterates on its own and the final result gets much closer to the target. The check can be unit or integration tests, screenshots (browser, iOS simulator) or a command's output.

Example: provide a mock, build the UI, take a screenshot, fix, and repeat 2 or 3 times.

(This principle is applied to interfaces in `anti-slop-ui`. For work the agent can't judge itself, separate the builder from a skeptical evaluator: see `agent-harness`.)

## 4. Plug in your team's tools
- **Command-line tools**: tell Claude they exist and that it can read their `--help`. If the usage comes up often, note it in CLAUDE.md.
- **MCP servers**: declare them in a `.mcp.json` file committed with the project. The whole team gets them without installing anything by hand.

## 5. Context
- **CLAUDE.md at the project root**: read at every session. Commit it and share it. One or two lines on what the repo is for, then spend the tokens on **gotchas** the agent can't see by reading the files (for example "types live in one file and nowhere else"). Skip what is obvious from the file tree. **Keep it short**: a long file burns context for little gain. Detailed procedures (how to verify, how to release) go in a skill that CLAUDE.md points to.
- **Personal CLAUDE.md**: not committed, holds each person's preferences.
- **CLAUDE.md in subfolders**: loaded when the agent works in that folder.
- **Skills**: a folder with a `SKILL.md` in `.claude/skills/`, at project or user level, loaded only when its description matches the task or when called as `/name`. Custom commands have been merged into skills: files in `.claude/commands/` still work, but write new ones as skills.
- **Automatic memory**: the agent saves what it learns about the project and your preferences on its own and reloads a short index each session. To record something, ask it to remember; `/memory` shows and edits what is kept. The old `#` shortcut is gone from the documentation.
- **Settings hierarchy** (enterprise, user, project): applies to memory, commands, permissions and MCP servers. At enterprise level you can pre-approve a command for everyone or block a URL for good.
- **Where to start**: shared project context. Written once, it benefits the whole team.

## 6. Useful shortcuts (check against the current version)
- **Esc**: safely interrupts the agent so you can correct course (for example "19 of these 20 lines are fine, change this one").
- **Esc twice** (empty prompt): opens **rewind**. Every edit is checkpointed; you can restore the code, the conversation or both to an earlier point (`/rewind` does the same). Changes made by shell commands are not tracked: rewind is not a substitute for git.
- **Unattended runs** belong in an isolated environment (a sandbox, a container or a cloud session) with no production credentials, not in a permissive mode on your own machine. The reasoning is the rule of two in `agent-patterns`.
- **Shift+Tab**: cycles the **permission modes**: ask before each edit, accept edits automatically (shell commands still ask), plan mode, and where your plan offers it an auto mode in which a classifier approves routine actions. Pick the mode per task instead of approving prompts by reflex.
- **Auto mode in practice** (checked against the official docs on 2026-12-10). A separate classifier model reviews each action before it runs, in a fixed order: your allow, ask and deny rules first, then built-in approval of reads and edits inside the working directory, then the classifier; a block comes back to the agent with a reason. By default it blocks things like running downloaded code, force pushes, production deploys, mass deletes, sending sensitive data out, and merging a PR no human approved; it allows local edits, declared dependencies and pushes to the working repository. It stops and asks again after 3 blocks in a row or 20 in total.
  - It is not a safety guarantee: it sees your messages, CLAUDE.md and the tool calls, not everything the agent read, so hostile content can still shape calls. Keep sensitive operations behind a human or a sandbox.
  - Entering it drops broad allow rules that grant arbitrary code execution (such as a blanket shell allow); narrow ones (a single test command) stay.
  - Anything that must never happen goes in a **deny rule**, not in a sentence in the conversation: spoken boundaries are re-read from the transcript and can be lost when the context is compacted. A human checkpoint (before push or PR) goes in an **ask rule**.
  - Repeated blocks usually mean the classifier doesn't know your infrastructure: declare trusted repos, services and buckets in the auto-mode settings instead of approving one by one, and check the built-in lists with the CLI's defaults command.
- **`!`**: runs a shell command whose output goes into the context.
- **`@`**: mentions a file or folder.
- **`--resume` or `--continue`**: resumes a session.
- **macOS dictation**: speaking your requests encourages detailed requests, which improves results.
- **Images**: you can drag and drop or paste a mock directly.

## 7. Non-interactive mode
`claude -p "<request>"` works like a Unix utility: pipe data in, get text out, or JSON with `--output-format json`. Example uses: CI, incident response, analysing a large log file. In scripts, `--bare` skips CLAUDE.md, hooks, skills and memory so the run depends only on what you pass.

## 8. Parallel sessions
Power users run several sessions at once, each in its own checkout or git worktree, often through tmux or SSH. How to isolate them, split ownership and share contracts: see `parallel-agents`.

## 9. Keep token use proportional
- `/clear` between unrelated tasks: stale context is paid on every message. `/rename` first so you can `/resume` later.
- Match the model to the job: the default is now the strongest model at medium effort; a cheaper model costs less on routine work and on simple subagents.
- **Split by cost of thinking** (one large company's measured cases, plus one demo, so reported): run tool-heavy or exploratory steps in a **worker subagent on a smaller model that returns only a short, bounded summary** (one tool-heavy skill cost 46% less per use); put deterministic steps in a **script** the agent runs instead of re-deriving them each time; keep the strongest model for planning and for the judge at gates (before locking a plan, after the same mistake twice, before any "done"). Measure the cost of each change on its own: a change that helped one skill did nothing for another.
- **Hand a finished task down to a cheaper model by testing the skill on it** (one open project's published loop, read on its page, not reproduced, so reported). After a strong-model run you accept, have the strong model write a skill for one named task, one cheaper model and one harness: steps, decisions, traps and checks, but never the finished output or a script that writes it. Then run the cheap model as a student in a fresh copy of the starting state with only the original prompt and that skill (global context and other skills off). Run the checks on the reference first; a check the reference fails is broken. Compare against the reference, find the first point where the student went wrong, fix the skill there, and rerun about three trials per version until it matches. A skill proven for one model does not transfer: retest when the model, harness or task changes, and keep the strong model at the gates (section above).
- Keep CLAUDE.md under about 200 lines; move workflow-specific instructions into skills, which load only when used.
- Prefer CLI tools (`gh`, cloud CLIs) to MCP servers when both exist; disable unused MCP servers (`/mcp`); `/context` shows what fills the window.
- Let hooks pre-filter big outputs (for example keep only error lines of a log) before the agent reads them.
- Check `/usage`: it attributes usage to skills, subagents and MCP servers and lists recommendations; `/insights` reports friction in how you work.
- Cut round trips, not checks: one clear request with the verification built in costs less than three vague ones and a fix.

## 10. Pick the effort level per task
Effort sets how much the agent verifies, tests edge cases and decides on its own. Higher effort mostly fixes **missed edge cases**; it does not fix a wrong approach. Change it mid-session with `/effort`.

| Effort | Use for |
|---|---|
| Low | Staying in the loop: brainstorming, sketches, small edits. A design sketch in about a minute instead of half an hour |
| Medium (the default) | Most everyday feature work |
| High, extra high | Work where verification matters: a bug in an existing codebase, code review, security, performance |
| Max | Long autonomous runs that must verify themselves. The documentation warns of diminishing returns and overthinking: try it on one task before making it a habit |

A good loop for a new feature: give a spec and ask the agent to **interview you** about missing details; build on low or medium; review that it got the gist and iterate; then **verify and test on high**. The more detailed the spec, the less the effort level changes the result.

## 11. Write context for current models
Recent models need far less instruction: the vendor removed most of its own system prompt with no measurable loss. Apply the same to your CLAUDE.md files and skills (`/doctor` helps right-size them):
- **Judgment over rules.** Replace absolute rules with the intent ("match the surrounding code's comment density" rather than "never write comments"). Conflicting rules across CLAUDE.md, skills and the request make the agent hesitate. Keep hard rules only where a mistake is costly.
- **Design the interface rather than give examples.** Examples narrow what the agent explores. Make tools, scripts and file formats self-explanatory (named parameters, enumerated states).
- **Progressive disclosure.** A skill is a light guide; split long ones into files loaded only when needed, rather than one big file of every practice.
- **A rule that must hold goes in code, not in prose.** Instruction files are context, not enforced configuration (the vendor documentation says so): the agent may follow a line at the start of a session and drop it later. Convert each rule that must never be broken into something that fails: a linter or type rule, a test, a CI check, a pre-tool hook, or a deny rule in the settings. Keep prose for judgment calls. Then audit the file: delete plans that are finished, text that repeats what the code already says and lines the model follows by default; the built-in `/doctor prompt-audit` flags instructions written for older models, references to files or commands that no longer exist, and conflicts. Test the remaining lines blind: remove one, run an eval or a real task, and put it back only if the result gets worse.
- **Feedback is closed by a check, not by a note.** When a person has to report something, ask what will fail next time instead of them: a test, a removed permission, a scheduled check. A rule written down and nothing else tends to be broken again; if no check is possible, keep the item open and say so.
- **Say it once**, where it applies (tool instructions in the tool's description, not repeated elsewhere).
- **Rich references beat descriptions.** A test suite, a function to port or an **HTML mockup** of a design gives better results than a written description or a screenshot. A rubric lets a verifier agent check taste.
- **Encode what is yours.** The best skills carry opinions and knowledge specific to you, your team or your product, not what the model already knows.

## Success criterion
A new session in the repository makes a correct change without the project being explained again: CLAUDE.md is under about 200 lines and holds only what the code doesn't show; every sizeable task had a plan approved before code and a check the agent ran itself; and `/context` shows no MCP server or skill loaded that the work doesn't use.

## Out of scope
- The visual quality of interfaces: see `anti-slop-ui`.
- Several agents on one repository, scripted fan-outs and agent teams: see `parallel-agents`. A separate judge for work the agent can't grade: see `agent-harness`.
- Auditing a CLAUDE.md or a skill that already exists: `challenge-audit`. Building and testing a skill step by step: `write-skill`. Architecture of an LLM feature in your product: `agent-patterns`.
- The full workflow, one skill per step: `brainstorm`, `plan`, `execute-plan`, `debug`, `verify-before-done`, `review-diff`, `commit-and-pr`; `workflow-map` says which one is next.
- Prompts inside a product's own LLM features: not covered by this library (map row 3).

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
