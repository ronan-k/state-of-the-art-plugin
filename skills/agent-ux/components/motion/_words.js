// Word splitting for <vg-stream-text>. DOM-free and tested.

const SPACE = /(\s+)/u;
// Scripts written without spaces between words: one "word" would be the whole sentence.
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}]/u;

let wordSegmenter;
function defaultSegmenter() {
  if (wordSegmenter === undefined) {
    wordSegmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'word' }) : null;
  }
  return wordSegmenter;
}

/** Split text into tokens that keep every character: joining token.text gives the input back.
 *  -> [{ text, space }] where `space` marks a run of whitespace (spaces, tabs, newlines,
 *  no-break spaces), kept exactly as written. Text in scripts without spaces is cut into
 *  words with Intl.Segmenter when it exists, with punctuation attached to the word before it. */
export function splitWords(text, { segmenter = defaultSegmenter() } = {}) {
  const out = [];
  for (const part of String(text ?? '').split(SPACE)) {
    if (part === '') continue;
    if (/^\s+$/u.test(part)) { out.push({ text: part, space: true }); continue; }
    if (segmenter && UNSPACED.test(part)) {
      let open = null;
      for (const seg of segmenter.segment(part)) {
        if (seg.isWordLike || !open) { open = { text: seg.segment, space: false }; out.push(open); }
        else open.text += seg.segment;
      }
    } else {
      out.push({ text: part, space: false });
    }
  }
  return out;
}

/** What to add when the full text goes from `prev` to `next`.
 *  -> { reset, delta }: `reset` is true when `next` does not continue `prev` (start over). */
export function appendDiff(prev, next) {
  const a = String(prev ?? '');
  const b = String(next ?? '');
  if (b.startsWith(a)) return { reset: false, delta: b.slice(a.length) };
  return { reset: true, delta: b };
}
