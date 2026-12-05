---
name: claude-code-fundamentals
description: Use to start with Claude Code, improve how you work with it, or train someone. Covers the learning order (questions about the code first, then edits), plan before code, the verification loop, context (CLAUDE.md, commands, MCP), shortcuts, non-interactive mode and parallel sessions. Not for the visual quality of interfaces (see anti-slop-ui).
---

Version 0.1 · Updated 2026-12-05 · Status: to verify · Next review: 2027-01-04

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

(This principle is applied to interfaces in `anti-slop-ui`.)

## 4. Plug in your team's tools
- **Command-line tools**: tell Claude they exist and that it can read their `--help`. If the usage comes up often, note it in CLAUDE.md.
- **MCP servers**: declare them in a `.mcp.json` file committed with the project. The whole team gets them without installing anything by hand.

## 5. Context
- **CLAUDE.md at the project root**: read at every session. Commit it and share it. It holds common commands, the style guide, key files and architecture decisions. **Keep it short**: a long file burns context for little gain.
- **Personal CLAUDE.md**: not committed, holds each person's preferences.
- **CLAUDE.md in subfolders**: loaded when the agent works in that folder.
- **Custom commands**: one file per command in `.claude/commands/`, at project or user level.
- **Settings hierarchy** (enterprise, user, project): applies to memory, commands, permissions and MCP servers. At enterprise level you can pre-approve a command for everyone or block a URL for good.
- **Where to start**: shared project context. Written once, it benefits the whole team.

## 6. Useful shortcuts (check against the current version)
- **Esc**: safely interrupts the agent so you can correct course (for example "19 of these 20 lines are fine, change this one").
- **Esc twice**: jumps back in the conversation history.
- **Shift+Tab**: auto-accepts file edits. Shell commands still need approval.
- **`#`**: saves an instruction to memory.
- **`!`**: runs a shell command whose output goes into the context.
- **`@`**: mentions a file or folder.
- **`--resume` or `--continue`**: resumes a session.
- **macOS dictation**: speaking your requests encourages detailed requests, which improves results.
- **Images**: you can drag and drop or paste a mock directly.

## 7. Non-interactive mode
`claude -p "<request>"` works like a Unix utility: pipe data in and get JSON out. Example uses: CI, incident response, analysing a large log file.

## 8. Parallel sessions
Power users run several sessions at once, each in its own checkout or git worktree, often through tmux or SSH.

## Out of scope
- The visual quality of interfaces: see `anti-slop-ui`.
- How to phrase a request independent of the tool: Prompting domain, still empty.

