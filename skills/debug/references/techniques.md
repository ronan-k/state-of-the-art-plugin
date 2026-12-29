# Debug techniques in detail

Verified 2026-12-21. Load the section you need.

## Setting uncommitted work aside safely

Goal: learn whether the in-progress edits cause the failure, without losing or reshuffling any of them.

1. Announce what you are about to do.
2. Stash the work with a unique message and **include untracked files**. Without them the tree only looks clean, and a bug living in a new file survives and reads as "not the edits".
3. Check that an entry was actually created. Some dirty states (a modified submodule, for example) produce none. If none was created, do not restore anything and do not report the tree as restored.
4. Rerun the reproduction check.
5. Restore that exact entry, whatever the result, and keep staged work staged. Never use a bare pop: it takes whatever is on top of the stack, which may be an entry that test tooling, another terminal or another session pushed meanwhile.
6. If restoring conflicts, show the output and the entry reference and stop. Never auto-resolve a conflict in someone's unfinished work.

Reading the result: failure gone means the edits are the cause and the correction belongs in that unfinished work. Failure still there means the edits are cleared and you have a clean tree to trace against. Skip the experiment when the changed files plainly cannot reach the failing behaviour.

## Tracing a bad value to its source

- Read the stack from the failure outwards, opening each frame. The first frame whose input is already invalid bounds the search: the cause is at or before it.
- When the chain cannot be followed by reading, log just **before** the risky operation, not after it fails: the value, the working directory, relevant environment, and a captured call stack.
- In test runs write to standard error; the application logger is often silenced there.
- Tag every temporary line with one marker so removal is a single search.
- The root cause site is where valid input turns into invalid output, not the first function that looks odd.

## Finding the test that pollutes

Symptom: a file, directory or piece of shared state appears during the suite, or a test fails only after some other test ran.

Run the test files one at a time in a loop. Before each, skip if the unwanted state already exists; after each, check whether it appeared; stop at the first file that creates it. Then run that file alone and trace as above. For order-dependent failures, bisect the list of tests that run before the victim. A dozen lines of shell is enough; do not guess from names.

## Waiting on conditions instead of sleeps

A fixed delay in a test is a guess about speed. It passes on a fast machine and fails under load, and raising it only makes the suite slower and the race rarer.

- Poll for the condition you actually care about (an event arrived, state is ready, a count was reached, a file exists).
- Always give the poll a timeout whose error says what was awaited.
- Read fresh state inside the loop; a value captured before the loop never changes.
- Poll at a modest interval (around ten milliseconds), not a busy loop.
- A fixed delay is right only when time itself is under test (debounce, a tick interval). Then wait for the triggering condition first, derive the delay from the known interval, and comment why.

Raising a sleep until a test passes "most of the time" is the signal to stop and ask why the state is late, which is a step 1 question.

## Should the guard go at every layer?

After a bad-data bug, a single check at one spot can be bypassed by another path or by a mock. Two things are worth more than checks sprinkled everywhere:

- a structural change that makes the bad state unrepresentable or routes every caller through one correct helper;
- a guard at the dangerous operation itself (destructive, security-sensitive, irreversible), so no caller can reach it with bad state. In test runs, such a guard can refuse to act outside a temporary directory.

Entry validation at the public boundary stays useful. Add further layers only where a distinct path really bypasses the others, and prove each one by removing it and watching a test fail.
