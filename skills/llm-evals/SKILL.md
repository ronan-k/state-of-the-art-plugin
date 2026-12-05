---
name: llm-evals
description: Use when an app has an LLM feature (chatbot, classifier, summarizer, extraction, agent) and you need to define what "good" means and measure it before and after every prompt or model change: success criteria, test sets with edge cases, and graders (code, LLM-as-judge, human). Not for choosing the agent architecture (see agent-patterns) nor for browser tests of the app (see e2e-testing).
---

Version 0.1 · Updated 2026-12-05 · Status: to verify · Next review: 2027-01-04

# Evaluating LLM features

## 1. Define success criteria first
Good criteria are **specific, measurable, achievable and relevant**. Quantify even fuzzy goals: not "safe outputs" but "fewer than 0.1% of 10,000 test runs flagged as toxic"; not "good sentiment" but "F1 ≥ 0.85 on a held-out set, 5 points above baseline".

Most features need **several criteria at once**. Pick from:
- task fidelity (does it do the job), consistency (same answer to paraphrased questions), relevance and coherence;
- tone and style, privacy (no leaked personal data), context use (does it use what it was given);
- latency (for example p95 under a target) and cost per call.

## 2. Build the test set
- Mirror **real inputs**, then add edge cases: missing or irrelevant input, very long input, hostile or harmful input, ambiguous cases where humans would disagree too.
- **Volume beats polish**: many automatically graded cases beat a few hand-graded ones. Typical sets run from 50 to 1,000 cases.
- Seed with real examples, then let a model generate more variations from them. Keep a held-out part you never tune against.

## 3. Choose the grader: fastest reliable option first
1. **Code-based**: exact match, string contains, regex, JSON schema, numeric tolerance, similarity scores. Fast, reliable, scalable; weak on nuance.
2. **LLM-as-judge**: flexible and scalable for nuanced criteria. Check its agreement with a few human-graded cases before trusting it at scale.
3. **Human**: best quality, slow and expensive. Use it to calibrate, not to run every eval.

## 4. Writing a good LLM-as-judge
- A **detailed rubric** with automatic-fail conditions (for example "must name the product in the first sentence, otherwise incorrect"). One criterion may need several rubrics.
- Ask for a **discrete output**: correct/incorrect, yes/no or a 1–5 scale, inside a tag you can parse.
- Let the judge **reason before scoring** (thinking on).
- Use a **different model** from the one being graded when you can.
- When a reference answer exists, grade against it (golden-answer grading).

## 5. Example eval recipes
| Feature | Criterion | Grader |
|---|---|---|
| Classifier (sentiment, routing) | Accuracy / F1 on labeled cases with sarcasm and mixed cases | Exact match after normalizing case and spaces |
| FAQ bot | Consistency across paraphrases | Embedding cosine similarity within groups of paraphrased questions |
| Summarizer | Relevance and coherence | ROUGE-L against reference summaries, plus LLM judge |
| Support assistant | Tone | LLM judge, Likert 1–5 |
| Health or HR assistant | Privacy | LLM judge, yes/no "contains personal data" |
| Multi-turn assistant | Context use | LLM judge, 1–5 |

## 6. Run it like tests
- Run the eval on **every prompt or model change**, and compare against the last baseline before shipping.
- Track the score per criterion over time; a gain on one criterion must not hide a drop on another.
- A failing case goes back into the test set permanently.

## Success criterion
Each LLM feature has written numeric targets per criterion, an automated eval of at least 50 cases including edge cases, and a baseline that every change is compared against before release.

## Out of scope
- Choosing the architecture (workflow vs agent, evaluator-optimizer loops at run time): see `agent-patterns`.
- Browser tests of the app around the feature: see `e2e-testing`.

