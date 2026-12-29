---
name: forms-ux
description: "Use whenever you build or fix a form or multi-step input flow (sign-up, login, checkout, onboarding, settings, CRM or field-app data entry): what to ask, one question per page, labels and hints, input types and autofill, submit behaviour, validation timing, error summary and inline messages, preserving input, back links and progress. Use it when users abandon a form, complain about errors, or when an agent generates a form. Not for general error, empty and loading states (see ui-states-feedback) nor for the accessibility checklist as a whole (see accessibility), nor for storing and syncing entered data offline (see android-offline-first)."
---

Version 0.3 · Updated 2026-12-08 · Status: active · Next review: 2027-03-08

# Forms and input flows

## 1. Ask less
- Know **why** you ask every question; drop what you don't really need.
- Never ask for the same thing twice in one journey: prefill it or offer it to select.
- Allow "I don't know" or "I'm not sure" when that is a real answer.
- Accept answers in any unambiguous format: spaces, dashes, brackets and stray characters in numbers and codes are stripped silently, not rejected. Names may contain apostrophes, accents, hyphens.

## 2. Page structure
- Start with **one question per page**; group related questions only when research shows it helps (for example, expert internal tools). On a grouped page, the heading is a statement and each field has its own label.
- The question can be the page heading (label or legend used as the heading, so screen readers hear it once). Each page heading is unique and specific.
- Every question page has a **back link** at the top, a heading, and a **"Continue"** button aligned left. The browser back button must still work and restore the previous state; after a one-time action (payment, submission) it shows a sensible message instead of repeating it.
- **Hint text**: one short sentence under the label, no links, no long explanations (screen readers read it with the field). For complex questions, use a statement heading, explanatory text, then a precise question as the label.
- Mark optional fields with **"(optional)"**; **never asterisks** for required ones.
- Progress indicator only if testing shows users need it, after simplifying the questions; show "Question 3 of 8" only if the total is reliable.

## 3. Controls that behave
- Every control has a real `<label>`; clicking the label focuses the field; checkbox/radio and label share one generous hit target.
- Right `type`, `inputmode` and **`autocomplete`** (name, email, tel, address, `one-time-code`) so the right keyboard and autofill appear; spellcheck off for emails, codes, usernames.
- On mobile, input text at least 16px, or iOS zooms the page on focus.
- **Never block typing or paste**, even in number, code or password fields: accept, then explain. Trim trailing whitespace that text expansions add.
- Placeholders show an example value ("+33 6 12 34 56 78"), never replace the label.
- Enter submits a single-field form; in a textarea, Cmd/Ctrl+Enter submits.
- **Don't pre-disable the submit button**: let people submit and see what's missing. What the button does while the request is in flight: `ui-states-feedback`, section 2.
- **Sign-in and sign-up**: `autocomplete="username"`, `current-password` on sign-in and `new-password` on sign-up, so managers fill and offer to generate; a show-password toggle instead of a confirm-password field; no confirm-email field. If the product has passkeys, add `webauthn` to the username field's `autocomplete` and start a conditional passkey request on page load (after checking the browser supports it), so the passkey appears in the same autofill list as saved passwords instead of behind a separate button. Password rules themselves: `web-app-security`.

## 4. Validation: when
- Validate when the user tries to **continue or submit**, not when they leave a field and not while they type. Exception: limits users would otherwise waste effort on (character count), if done accessibly.
- **Always validate on the server**; add client-side checks only for a proven user need, and keep both rule sets identical.
- Turn off the browser's built-in validation bubbles (`novalidate`) so all errors look and behave the same, and don't put the `required` attribute on inputs: with your own validation it only adds a second, different error path.
- Reject only what is impossible (13th month), too ambiguous to use, or missing when required. Eligibility or permission problems are **not** validation errors: send users to a page explaining why and what to do next.

## 5. Validation: how to show it
1. Redisplay the page with **every answer kept**, passing and failing.
2. Prefix the page title with "Error: " so screen readers announce it at once.
3. Put an **error summary** at the top, linking to each field, and move focus to it, even for a single error. This is the pattern for page-by-page journeys, and the safe default. In a dense app form that validates in place without reloading (a settings panel, an inline editor), focusing the first invalid field is the accepted alternative; pick one per product and keep to it.
4. Show each message **next to its field**, after the label and hint, with a colored border tying them together; name the exact sub-field ("Enter a year").
5. Use the **same text** in the summary and next to the field.

## 6. Writing the message
- Reuse the label's words: label "How many hours do you work a week?" → "Enter how many hours you work a week".
- Specific per case: empty, too long, too short, wrong characters, wrong format each get their own message; never "This field is required" or "Invalid input".
- **Instruction** for empty fields ("Enter your first name"), **description** for rule breaks ("First name must be 35 characters or less"); be consistent.
- Tone is the same as for any error (plain words, no blame, no codes: `ui-states-feedback`, section 4), and in a form also no "please", "sorry" or "oops". Don't repeat an example already shown in the hint.
- Track how often each error appears and fix the questions that cause the most.
- Button labels: in a step-by-step journey, "Continue"; for an action that does something, name the outcome ("Save API key", "Create invoice").

## Success criterion
On the key forms: no question without a stated reason, no answer lost on error, every error message specific and matching its field, and completion tested with keyboard and screen reader.

## Out of scope
- Error tone, in-flight buttons, unsaved-changes warnings and states outside forms (outages, empty results, loading): `ui-states-feedback`.
- Storing and syncing entered data offline: `android-offline-first`.
- Contrast, focus, target size and the full WCAG list: `accessibility`.
- Server-side input safety (injection, allow-lists): `web-app-security`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
