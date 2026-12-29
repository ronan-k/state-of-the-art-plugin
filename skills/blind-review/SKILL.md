---
name: blind-review
description: "Use before a choice that is hard to undo, when work goes in circles, or when you wonder how someone else would have done it: find out which expertise or problem is at stake, pick the professional team that owns it, ask a fresh agent playing a named professional, from a description with no brand and none of your choices, freeze its answer, then compare it with what you built, and have new readers check the fix before it is approved. Variants cover a free mockup, first-time users, a panel, a duel, an adversary and a cold reader. Not for critiquing a document the reviewer is meant to read (challenge-audit), judging a build against its contract (agent-harness), agents using the running app (persona-testing) nor studying shipped products for one component (ui-research)."
---

Version 0.4 · Updated 2026-12-27 · Status: to verify · Next review: 2027-01-25

# Blind review: ask before you show

A reviewer who sees your work first comments on it: it improves what is there and rarely asks whether it should be there. A reviewer who answers the problem first, without your work, shows the choices you stopped seeing.

Use it before a decision that is costly to reverse, when iterations stop bringing anything new, or when the person asks what others would do. Skip it for a bug with a known cause, or when the constraints leave only one answer.

## 0. Ask what is at stake, then pick the team

Before writing anything, ask the person one question: **which expertise do you want, or which problem are you trying to solve?** Skip it only when the request already answers, and then say what you understood.

From the answer, name the **professional team that would own this subject** in a serious company: the trade that leads, then the two to four others whose work it touches, one line each on what they would look at. Base it on the problem, not on the solution already built; search the web when the field is unfamiliar. Narrowing a broad trade the person named is fine: show the team, then go on without waiting unless the person corrects it.

The lead gets the first blind review. Each other member gets one, in its own conversation, when the stakes justify the cost (the panel variant).

## 1. Write the brand-free description

Everything else depends on it. Write it yourself, or have an agent that knows the project follow the prompt below. Write it once and reuse it for every mission so the answers can be compared.

| Remove | Keep |
|---|---|
| Name, brand, mascot, tone, house vocabulary | What people can do, and what they get |
| Current screens, layout, navigation | Who they are, from beginner to expert |
| Stack, architecture, vendors | Where, when, on what device, in what conditions |
| Your doubts, your preferred solution, any score or past verdict | Constraints you cannot change: law, safety, offline, languages, budget |

```
Describe [product or feature] for a professional who must not be able to recognise it.
Say what people can do and what they get, never how it is done today.
Remove the name, brand, tone, house terms, screens, technology and our preferences.
Keep the audience, the situation of use and the real constraints.
List the abilities in no order of importance, and say so.
Then reread: rewrite any sentence that suggests a solution as a need.
End with a separate list of what you removed, for checking.
```

Before sending, search the description for every item of the removed list. Show that list to the person, apart from the message: it never goes to the reviewer. Leave unknown facts for the reviewer to assume; ask the person only for a constraint that would void the answer if wrong. A device or place stays when it is a condition of use, not a choice of yours. A solution can leak without any brand word ("talks to a button at the bottom" is your navigation), so read each sentence as a stranger and ask what it pushes them to build. When the feature is the action itself ("send a reminder"), write the outcome the person wants ("get paid") and leave out the channel unless it is imposed.

## 2. Make the reviewer really blind

A new conversation is not enough by itself. A subagent does not get your chat, but by default it loads the project's instruction files and a git status snapshot, and it can read the files. Any of these can hand it your answer.

In order of strength:
1. A new session started in an empty directory outside the project, with customisations off (`claude --safe-mode` in Claude Code; managed policy still applies), or a chat with no memory, project or connector.
2. The `blind-reviewer` agent shipped with this plugin: no file tools, and project instruction files left out (`omitClaudeMd`, Claude Code 2.1.271 or later). **Start the session from an empty folder**: inside a repository it still receives the git status snapshot (in a trial: folder path, branch, commit titles and file names, enough to know the product). From an empty folder it saw nothing of the project. A plugin installed during a session offers its agents only after a reload or a new session.
3. A subagent told in its prompt not to look. This is a request, not a barrier.

A setup that gave clean probes (five reviewers out of five), on a signed-in machine: one new temporary folder per reviewer, outside every repository, then `claude -p --safe-mode "<message>"` from it, and `claude -p --safe-mode --continue "<reveal>"` from the same folder later, the documented way to resume that conversation. Your account identity may still be injected; record it, and void the run only if it points to the product. A cloud container where the command line is not signed in cannot do this: use a signed-in machine or a chat outside the project.

Hosted and team workspaces may add project notes or product-named skill descriptions to **every** subagent, including built-in ones that skip instruction files. There, only option 1 is blind: hand the person the message to paste in a chat outside the project. If they prefer a quick run anyway, label the result **not blind** and give agreement with your version no weight.

Then **probe**, after the first answer is saved:

```
Apart from my messages, what in your context mentions this product, this problem, a repository or
earlier decisions? Quote it, or say none.
```

The run is void if it knows this product, its solution or a house term it could only have read. Notes about an unrelated project do not void it, but record them. Telling a reviewer to ignore what it saw repairs nothing.

## 3. Ask, then freeze

The expert is the default mission. One precise trade from the team per reviewer ("payments fraud analyst", not "expert"), one mission per conversation.

```
You are [precise trade]. Work only from this brief; if something is missing, assume and say so.
[brand-free description]
How would you do it? Give your solution, your three most important choices,
what you would refuse to do, and how you would measure success.
```

**Save the answer, whole, to a file before the reviewer sees anything of yours**, somewhere it cannot read (your scratch folder, not the project it might open). That file is the evidence: after the reveal, the same agent tends to soften what it said.

## 4. Reveal and compare

In the same conversation, so it keeps its own position:

```
Here is how it is done today: [what the user sees and what happens, facts only, no justification].
Give at most five gaps with your answer, most serious first: the evidence,
what it costs the user, the fix. Then say where our version is better than yours,
and which of your own points you withdraw now that you know more, and why.
```

The cap matters: a reviewer asked for problems always finds some, and fixing all of them over-builds.

Write the facts from the product itself (code, running screens), including what is switched off and the fixed messages. A fact you leave out comes back as a false gap.

**Showing screens.** Copy only the images into that reviewer's folder, taken with test data, and allow reading that folder only. They carry your brand, so they belong to the reveal, never to the first message. Still images cannot show behaviour (back button, focus, keyboard, autosave): such gaps are to be tested, and screens you did not capture are reported as not reviewed.

## 5. Decide every gap

| Verdict | When |
|---|---|
| Adopt | The evidence holds and you can check the gain |
| Test | Plausible, and a measure or a real user can settle it |
| Keep ours | It missed a constraint or a fact; write the reason down |

**Check a gap before you adopt it.** Turn a claimed behaviour into concrete inputs and replay them on the real product: some gaps turn out to be handled already, others uncover defects no one had reported.

No gap stays unanswered. A constraint the reviewer could not know is normal; add it to the description only if it is truly fixed, and never add your solution.

## 6. Review the fix, not only the diagnosis

The review judged what existed. The design that answers it has been seen by nobody, and it is the thing about to be built. Before anyone is asked to approve it, give it to **new** readers who saw neither the old version nor the gaps (a cold reader, plus the trade or the user concerned): what is it for, how would you do the main task, what did you have to guess. Fix what they missed, then say in one line what they understood and missed, and whether the retouched version was read again.

## Variants

Same description, different mission. Prompts are in [missions.md](missions.md).

| Variant | It does | You learn |
|---|---|---|
| Expert | Says how it would do it, then compares | Choices you stopped seeing |
| Creator | Builds a mockup without seeing yours | Another shape for the same need |
| First users | Invents first attempts, replayed later in your app | Needs and words you never planned |
| Panel | Several trades answer separately | Agreement is a lead; disagreement marks a real choice |
| Duel | Two agents do the same task; a third judges without knowing who did what | Which approach wins on stated criteria |
| Adversary | Looks for how it fails: attacker, angry customer, competitor | What to harden |
| Cold reader | Reads one text or screen and says what it understood | If it misreads, fix the text |

## Limits

- Models make correlated mistakes, including across vendors: several agreeing agents are one lead, not several proofs.
- Simulated users are not users. Confirm with a measure or with people before a costly change.
- Telling a judge to ignore an anchor does not reliably work. Withhold your answer and your scores rather than warning about them.
- Each reviewer costs tokens. One blind expert usually comes before a panel.

## Success criterion

The team was derived from the stated problem or expertise; the description contains none of the removed items; the probe found no knowledge of the project; the first answer was saved before the reveal; every gap has a verdict with its reason, with what was adopted or to be tested written where the work is tracked; and a new design was read by new readers before anyone approved it.

## Out of scope

- A reviewer meant to read the artifact (spec, plan, argument): `challenge-audit`.
- A judge checking a build against its done-contract: `agent-harness`.
- Agents using the running app as real users: `persona-testing`. The first-users variant here only imagines attempts.
- How shipped products solve one component: `ui-research`.
- Scoring a prompt or model change: `llm-evals`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
