"use client";
// <vg-prompt-input> for React: Prompt input. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: chat/prompt-input.js. Example:
//   <VgPromptInput busy={running} onSubmit={(e) => send(e.detail.text)} onStop={stop} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgCommand {
  trigger: "/" | "@";
  value: string;
  label?: string;
  hint?: string;
}
export interface VgAttachmentInfo {
  name: string;
  size?: number;
  type?: string;
  [key: string]: unknown;
}

export interface VgPromptInputOwn {
  /** The field's label, read by assistive tech, not shown. */
  label?: string;
  /** Placeholder text. */
  placeholder?: string;
  /** The text in the field. */
  value?: string;
  /** The agent is running: Enter queues instead of sending, and Stop is offered. */
  busy?: boolean;
  /** Offered when the reader types "/" or "@". */
  commands?: VgCommand[];
  /** Messages waiting for the agent to finish, shown above the field. */
  queued?: string[];
  /** Character limit. 0: none. */
  maxLength?: number;
  /** Accepted files, like an input's accept: "image/*,.pdf". */
  accept?: string;
  /** Largest file in bytes. Default 10 MB. */
  maxSize?: number;
  /** Most files per message. Default 6. */
  maxFiles?: number;
  /** Hide the attach button and refuse dropped or pasted files. */
  noAttach?: boolean;
  /** Tallest the field grows before it scrolls. Default 8. */
  maxRows?: number;
  /** Event `vg-submit`. Cancelable: preventDefault() keeps the text in the field. Replaces the React form onSubmit prop on this element. */
  onSubmit?: VgEventHandler<{ text: string; attachments: VgAttachmentInfo[] }>;
  /** Event `vg-queue`. Fired instead of submit while busy. Cancelable. */
  onQueue?: VgEventHandler<{ text: string; attachments: VgAttachmentInfo[] }>;
  /** Event `vg-stop`. */
  onStop?: VgEventHandler<{}>;
  /** Event `vg-command`. */
  onCommand?: VgEventHandler<{ command: VgCommand }>;
  /** Event `vg-queue-remove`. */
  onQueueRemove?: VgEventHandler<{ index: number; text: string }>;
  /** Event `vg-attach`. */
  onAttach?: VgEventHandler<{ attachments: VgAttachmentInfo[] }>;
  /** Event `vg-attachment-remove`. */
  onAttachmentRemove?: VgEventHandler<{ attachment: VgAttachmentInfo }>;
}
export type VgPromptInputProps = VgHostProps<VgPromptInputOwn, VgPromptInputElement>;

/** The `<vg-prompt-input>` element, for a ref: `useRef<VgPromptInputElement>(null)`. Its methods exist once the element is defined. */
export interface VgPromptInputElement extends HTMLElement {
  /** Empty the field and drop the attachments. */
  clear(): void;
  /** Send what is in the field: vg-submit, or vg-queue while busy. A listener may preventDefault() to keep the text. */
  submit(): boolean;
  /** Attach files after checking type, size and count. Rejections are explained under the field. */
  addFiles(files: File[]): string[];
  /** Update one attachment, e.g. { status: 'uploading', progress: 0.4 } or { status: 'error', error: '…' }. */
  updateAttachment(id: string, patch: { status?: string; progress?: number; error?: string; [field: string]: unknown }): void;
  removeAttachment(id: string): void;
}

const spec = {
  tag: "vg-prompt-input",
  load: () => import("./kit/chat/prompt-input.js"),
  events: { onSubmit: "vg-submit", onQueue: "vg-queue", onStop: "vg-stop", onCommand: "vg-command", onQueueRemove: "vg-queue-remove", onAttach: "vg-attach", onAttachmentRemove: "vg-attachment-remove" },
  properties: ["commands", "queued"],
} as const;

export function VgPromptInput(props: VgPromptInputProps) {
  return <VgHost element={spec} {...props} />;
}
