---
name: claude-code-fundamentals
description: Use to start with Claude Code, improve how you work with it, or train someone. Covers the learning order (questions about the code first, then edits), plan before code, the verification loop, context (CLAUDE.md, commands, MCP), shortcuts, non-interactive mode, parallel sessions basics, choosing the effort level, writing CLAUDE.md and skills for current models, and keeping token use low. Not for the visual quality of interfaces (anti-slop-ui), running many agents on one repo (parallel-agents) nor separating builder and evaluator (agent-harness).
---

Version 0.3 · Updated 2026-12-06 · Status: to verify · Next review: 2027-01-05

# Claude Code fundamentals

## 1. Learning order
1. **First, ask questions about the code** without changing anything. For example: how is this class used, why does this function have so many arguments (Claude then digs through git history), what did I ship this week. This is how new engineers get onboarded: technical onboarding dropped from about 2-3 weeks to 2-3 days.
2. **Only then, have it edit code.** Along the way you learn what the agent gets right on the first try and what needs guidance.

## 2. Plan before code
For any sizeable task, just ask: "think, propose a plan and wait for my approval before writing code". No special tool needed. This avoids getting a big feature that isn't the one you wanted.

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
- **Custom commands**: one file per command in `.claude/commands/`, at project or user level.
- **Settings hierarchy** (enterprise, user, project): applies to memory, commands, permissions and MCP servers. At enterprise level you can pre-approve a command for everyone or block a URL for good.
- **Where to start**: shared project context. Written once, it benefits the whole team.

## 6. Useful shortcuts (check against the current version)
- **Esc**: safely interrupts the agent so you can correct course (for example "19 of these 20 lines are fine, change this one").
- **Esc twice**: jumps back in the conversation history.
- **Shift+Tab**: auto-accepts file edits. Shell commands still need approval.
- **Memory**: recent versions save relevant memories automatically; the older `#` shortcut wrote to CLAUDE.md.
- **`!`**: runs a shell command whose output goes into the context.
- **`@`**: mentions a file or folder.
- **`--resume` or `--continue`**: resumes a session.
- **macOS dictation**: speaking your requests encourages detailed requests, which improves results.
- **Images**: you can drag and drop or paste a mock directly.

## 7. Non-interactive mode
`claude -p "<request>"` works like a Unix utility: pipe data in and get JSON out. Example uses: CI, incident response, analysing a large log file.

## 8. Parallel sessions
Power users run several sessions at once, each in its own checkout or git worktree, often through tmux or SSH. How to isolate them, split ownership and share contracts: see `parallel-agents`.

## 9. Keep token use proportional
- `/clear` between unrelated tasks: stale context is paid on every message. `/rename` first so you can `/resume` later.
- Match the model to the job: Sonnet for most coding, the strongest model for hard design and multi-step reasoning, Haiku for simple subagents.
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
| Medium | Most everyday feature work |
| High | Work where verification matters: a bug in an existing codebase, code review, security, performance |
| Max | Fully autonomous runs: building and verifying a whole app end to end, hunting vulnerabilities |

A good loop for a new feature: give a spec and ask the agent to **interview you** about missing details; build on low or medium; review that it got the gist and iterate; then **verify and test on high**. The more detailed the spec, the less the effort level changes the result.

## 11. Write context for current models
Recent models need far less instruction: the vendor removed most of its own system prompt with no measurable loss. Apply the same to your CLAUDE.md files and skills (`/doctor` helps right-size them):
- **Judgment over rules.** Replace absolute rules with the intent ("match the surrounding code's comment density" rather than "never write comments"). Conflicting rules across CLAUDE.md, skills and the request make the agent hesitate. Keep hard rules only where a mistake is costly.
- **Design the interface rather than give examples.** Examples narrow what the agent explores. Make tools, scripts and file formats self-explanatory (named parameters, enumerated states).
- **Progressive disclosure.** A skill is a light guide; split long ones into files loaded only when needed, rather than one big file of every practice.
- **Say it once**, where it applies (tool instructions in the tool's description, not repeated elsewhere).
- **Rich references beat descriptions.** A test suite, a function to port or an **HTML mockup** of a design gives better results than a written description or a screenshot. A rubric lets a verifier agent check taste.
- **Encode what is yours.** The best skills carry opinions and knowledge specific to you, your team or your product, not what the model already knows.

## Out of scope
- The visual quality of interfaces: see `anti-slop-ui`.
- How to phrase a request independent of the tool: Prompting domain, still empty.

