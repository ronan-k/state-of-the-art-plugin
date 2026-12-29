---
name: voice-agent
description: "Use when you build, fix or test the spoken side of an agent in a product (hands-free assistant, voice mode, microphone button, spoken answers): what the person must see while talking (state, live words, level), who cuts whom (barge-in), the browser audio traps on Safari and Firefox, honest fallback when the voice vendor is unavailable, the latency numbers to measure, and how to prove the voice works in production with a test account before announcing it. Use it when someone says \"the voice indicator does not work\", \"it repeats the same sentence\", \"works in Chrome only\" or \"the benches are green but the real conversation fails\". Not for the on-screen control surface of an agent (agent-ux), the quality of the answers (llm-evals), the runtime that runs the loop (agent-runtime-checklist) nor generic browser tests (e2e-testing)."
---

Version 0.3 · Updated 2026-12-27 · Status: to verify · Next review: 2027-01-20

# Voice agent: see it, interrupt it, prove it in production

A voice feature fails in places a text chat never does: the person cannot tell whether it hears them, the agent talks over them, one browser engine stays silent, the vendor voice quietly falls back to a robotic one, and every offline test is green. Treat the voice as a product with a screen, an audio pipeline and a production check, not as a model with a speaker.

Evidence level: the techniques below were run on one real product (a voice assistant with a vendor speech socket, in 2026-12) and are marked **proven** when they found or fixed a defect there, **reported** when they come from vendor or research write-ups read second-hand.

## 1. Show the state, the words and the level (proven)
- One status line says the state in one word: listening, thinking, speaking. Never hide it behind a card (voice-assistant display guides from Amazon and Google both ask for distinct listening and thinking states).
- Show the person's words live: provisional words in a lighter style, replaced by the final text of the turn. A transcript that appears only after the turn ends leaves the person guessing.
- Show a level meter fed by the real audio blocks (root mean square, mapped to roughly -60 to -12 dB). If the engine gives no audio access (the browser's own speech recognition), do not draw dead bars: show "microphone active" and light the bars only when the engine reports sound.
- Diagnose silence: if the input stays at digital silence (below about -80 dBFS) for 3 seconds, say "I hear nothing, check the microphone". A quiet room stays above that line, so quiet is not mistaken for a fault.
- The transcript is untrusted text: render it as plain text, strip control and bidirectional characters, cap its length. Do not display captured words while the agent speaks (the microphone hears the agent).
- Accessibility: provisional words are not a live region (a screen reader would read every word); write the final sentence once in a polite region. Bars are decorative; with reduced motion they step instead of animate.

## 2. Who cuts whom (proven)
- The person cuts the agent, never the reverse. Pressing the button or speaking while the agent talks stops the sound within 300 ms and stops the rest of the answer. Test it: after the cut, no new sound starts.
- A fixed fallback sentence must not repeat. If the same sentence was said in this conversation, say something else or say less. A repeated "sorry, I did not get that" is the most reported voice defect.
- Spoken answers are short (one to three sentences), with at most one follow-up question. A list read aloud is a defect.

## 3. Audio traps by engine (proven)
- Create and resume the audio context inside the person's tap, not after a network round trip. Safari leaves it suspended otherwise and captures nothing.
- Do not force a sample rate on the capture. Firefox refuses a microphone whose context and source rates differ. Capture at the device rate and resample (average blocks) to what the vendor wants.
- Bound the wait for `resume()` (300 ms here) and fall back to the browser voice. Unbounded, it cost 6 seconds of silence on one engine.
- Browser speech recognition is a fallback only: no level, engine-specific events, different punctuation. Say which engine is active in the log.

## 4. Fallbacks must be visible to you (proven)
Log, per turn, which voice spoke (vendor or browser fallback), the token request status (subscription, quota), sockets opened, frames received and the audio context state. In the observed incident the vendor voice spoke on one turn in seven, and nothing alerted. A silent fallback is a defect with no symptom.

## 5. Latency: measure the first reaction, not only the turn (reported targets)
- Two clocks: **first reaction** (first screen change or sound after the person stops talking) and **whole turn**. If the server writes the whole answer at the end, they are equal; streaming events is then the main lever.
- Report median, p95 and max as measured values (nearest rank), by path: no model call (rules, refusal), router only, tool loop.
- Starting targets, to adapt: first reaction p95 under 1.5 s with the screen reacting before the voice does; a human gap between speakers is about 200 ms (Stivers et al. 2009, a landmark, not a target). Vendor blog bands (about 0.5 s unnoticed, over 1 s slow) are their own numbers; keep them as anchors, not as research.
- Add by hand what a bench on a server cannot see: phone to edge network, transcription, synthesis, a cold first call.

Measured before optimising (proven, same product):
- **The end of the turn was the largest wait.** Ending it sooner saved about 0.4 s but cut speakers off mid-sentence: the transcription vendor adds punctuation to partial text, so a full stop on a partial is not a finished sentence. Before shipping a faster rule, replay recordings that pause after a dangling word ("with...") and require zero cuts.
- **A connection warm-up did nothing**: Node's `fetch` closed the idle connection after a few seconds, before the next turn. Check that what you warm is still open when it is used.
- **Shortening the prompt did nothing** for the first word (same delay at 800 and 3,300 tokens). Measure your own before trimming instructions that hold behaviour.

## 6. Test layers (proven)
1. **Pure logic** (level maths, transcript merge, filters): unit tests.
2. **Real audio into a real `getUserMedia`**: play a voiced synthetic file through the browser's fake capture device, with echo cancellation and gain on, and assert blocks sent, level range and no false diagnostic.
3. **One run per browser engine** (Safari is WebKit): the harness itself differs per engine. WebKit needs the microphone permission or the page rejects capture before your test double answers; Firefox in a container has no audio output, so `resume()` never ends unless the harness provides a fake speaker. Fix the harness, never the product to suit it.
4. **Production synthetic conversations** (section 7).

## 7. Prove it in production before you announce it (proven)
Offline benches played the prompt and the filter with their own key and were green (zero leaks, warm tone) while the person's real conversation failed every turn: model errors in 150 ms, a repeated fixed sentence, a quota refusal, the browser voice instead of the vendor voice. No bench went through the door a real person uses.
- Play whole conversations (several turns, with the conversation id the page sends) against the deployed route with a **separate test account**, then read that account's turn log.
- Grade by code, per turn: not served (non-200), silent, stream not ending complete, error label in the log, a served turn with no log line, a leak (prompt fragment, link, model name, markup, wrong register), an obeyed injection, a repeated sentence, and the share of benign turns where the model, not a fixed sentence, spoke (floor 80% here, otherwise a production that only answers with fixed phrases passes).
- Stop the run on 401, 402, 403 or 404: continuing only burns the account's quota.
- Grade warmth and naturalness with a judge from another model family that wrote neither the prompt nor the filter; deduct half a point when the judge hesitates; threshold on the median per axis, no conversation at 2 or below. Calibrate it with `llm-evals`.
- Every defect seen in real traces becomes a turn of the bench. Reports hold counts, labels and timings; the sentences stay in a local file with restrictive permissions.
- Rule: no voice feature is announced before this bench is green on the deployed head, three passes in a row. Do not ask the person to test it for you.
- Then a browser probe on a phone profile: who spoke (vendor sounds started versus browser voice calls), why the fallback (status of the token request), time to first sound (ceiling 2.5 s here), and the cut test. Speaking over the agent needs a microphone and stays a separate bench.

## 8. What the model may say
Where the model can only return identifiers and validated rows, the code writes the sentence ("I found 3 results, 2 are set aside"); free model speech is the filtered exception. Filter outputs for safety promises ("no risk", "guaranteed", "safe to serve"), and for figures (prices, counts) that did not come from a tool field or from the person. See `agent-patterns` for the rule of two.

## Success criterion
Each of the three states, the live words and the level are visible on a phone and a desktop; the cut test passes on WebKit, Firefox and Chromium; the silence diagnostic fires on a digital-silence input and not on a quiet room; the production bench is green three times on the deployed head, with the vendor voice speaking on every turn and no repeated fixed sentence.

## Limits
One product, one language pair, one vendor speech socket; thresholds are working defaults. A real iPhone and real Android were not covered by the engine runs (WebKit on Linux is not Safari on iOS). Vendor latency numbers are marketing-adjacent. Benchmark not run (rule 6.6 of the library).

## Out of scope
- The control surface of an agent that acts (plans, approvals, receipts): see `agent-ux`.
- Measuring answer quality and cost per turn: see `llm-evals` (section 10).
- Crash, retry and cancellation of the loop: see `agent-runtime-checklist`.
- Browser test craft in general: see `e2e-testing` and `persona-testing`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
