"use client";
// <vg-message> for React: Chat message. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: chat/message.js. Example:
//   <VgMessage role="agent" status="streaming" text={partial} onRetry={retry} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgMessageOwn {
  /** Default "agent". */
  role?: "user" | "agent" | "system";
  /** Name shown above the message. */
  author?: string;
  /** When it was sent (ms or ISO). */
  at?: string | number;
  /** Default "done". */
  status?: "streaming" | "done" | "stopped" | "failed";
  /** Plain source, used by Copy and Edit and shown when no children are given. */
  text?: string;
  /** Why it failed, shown with Retry when status is "failed". */
  error?: string;
  /** User messages only: offer Edit. */
  editable?: boolean;
  /** Mark the message as edited. */
  edited?: boolean;
  /** The reader's rating of an agent message. */
  feedback?: "good" | "bad" | "";
  /** Which version of this reply is shown (1-based). */
  branch?: number;
  /** How many versions exist. Above 1 shows the "2 / 3" navigation. */
  branches?: number;
  /** Footer actions of an agent message, space separated. Default "copy retry feedback". */
  actions?: string;
  /** Event `vg-copy`. */
  onCopy?: VgEventHandler<{ text: string }>;
  /** Event `vg-retry`. */
  onRetry?: VgEventHandler<{ text: string }>;
  /** Event `vg-feedback`. */
  onFeedback?: VgEventHandler<{ value: "good" | "bad" | null }>;
  /** Event `vg-branch-change`. */
  onBranchChange?: VgEventHandler<{ branch: number; branches: number }>;
  /** Event `vg-message-edit`. */
  onEdit?: VgEventHandler<{ text: string; previous: string }>;
}
export type VgMessageProps = VgHostProps<VgMessageOwn, VgMessageElement>;

/** The `<vg-message>` element, for a ref: `useRef<VgMessageElement>(null)`. It has no methods of its own. */
export type VgMessageElement = HTMLElement;

const spec = {
  tag: "vg-message",
  load: () => import("./kit/chat/message.js"),
  events: { onCopy: "vg-copy", onRetry: "vg-retry", onFeedback: "vg-feedback", onBranchChange: "vg-branch-change", onEdit: "vg-message-edit" },
} as const;

export function VgMessage(props: VgMessageProps) {
  return <VgHost element={spec} {...props} />;
}
