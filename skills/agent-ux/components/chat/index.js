// Chat: the conversation library. Importing this file registers every element.
export { VgMarkdown } from './markdown.js';
export { VgCodeBlock } from './code-block.js';
export { VgThread } from './thread.js';
export { VgMessage } from './message.js';
export { VgPromptInput } from './prompt-input.js';
export { VgAttachment } from './attachment.js';
export { VgSuggestions } from './suggestions.js';
export { VgReasoning } from './reasoning.js';

// Pure logic, usable without a DOM (and from node).
export { parseMarkdown, parseInline, renderBlocks, renderBlock, renderInline, markdownToHtml, createIncremental, safeUrl, escapeHtml } from './markdown-parse.js';
export { tokenize, highlightLines, resolveLang, langLabel } from './highlight.js';
export { streamText, frameBatcher } from './stream.js';
export * as scrollLogic from './scroll-logic.js';
export * as promptLogic from './prompt-logic.js';
