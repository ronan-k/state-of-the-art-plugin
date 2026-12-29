# Contributing

Found a mistake in a skill? Please fix it and open a pull request. Small corrections are as welcome as large ones: a wrong command, a dead link, advice that no longer holds, a sentence nobody understands.

## Send a fix

1. Fork the repository and create a branch.
2. Edit the skill in `skills/<skill-name>/SKILL.md`. Keep the change to one subject.
3. Add one dated line to the changelog at the end of `README.md`.
4. Run the check: `python3 tools/check_agnostic.py`.
5. Open the pull request. Say what was wrong, how you noticed, and how you checked the fix.

You can ask your coding agent to do all of this. Read the change yourself before you send it.

## What a fix needs

- **Evidence.** A link to a primary source, or what you ran and what happened.
- **Your own words.** Do not paste text from other authors.
- **Nothing private.** No project, company or personal names, local paths, or links to agent sessions. The check catches part of this, not all of it.

## New skills

Open an issue first. The library avoids overlapping skills, so a new idea often fits better inside an existing one. The rules are in the second half of the [README](README.md#how-the-library-is-maintained).

## No time for a fix?

[Open an issue](https://github.com/ronan-k/state-of-the-art-plugin/issues/new) with the skill's name, what it said and what happened instead.

Contributions are published under the library's licence, [CC BY 4.0](LICENSE), and contributors are credited in the README.
