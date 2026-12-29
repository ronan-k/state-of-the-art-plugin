"use client";
// <vg-timeline> for React: Activity timeline. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: agent/timeline.js. Example:
//   <VgTimeline receipts={receipts} pending={[{ label: "Refund waits for you", kind: "approval" }]} since={lastSeen} onUndo={(e) => api.undo(e.detail)} />
import { VgHost, type VgHostProps, type VgEventHandler, type VgTier } from "./ux-react";

export interface VgReceiptData {
  id: string;
  action: string;
  target?: string;
  tier: VgTier;
  status: "done" | "running" | "undone" | "failed";
  at: number | string;
  agent?: string;
  href?: string;
  undoUntil?: number | string;
  noUndoReason?: string;
  attempted?: string;
  edited?: string;
}
export interface VgPendingItem {
  label: string;
  kind: "approval" | "question" | "plan" | "failure";
}

export interface VgTimelineOwn {
  /** The receipts to list. */
  receipts?: VgReceiptData[];
  /** What is waiting for the user right now. */
  pending?: VgPendingItem[];
  /** When the user left (ms or ISO): later receipts are grouped as "While you were away". */
  since?: string | number;
  /** Minutes without activity that start a new group. Default 30. */
  gap?: number;
  /** Receipts rendered at first and added by "Show more". Default 50. */
  chunk?: number;
  /** Default "newest". */
  order?: "newest" | "oldest";
  /** Heading. Default "Activity". */
  label?: string;
  /** Search and filter chips. Default "auto" (from 8 receipts). */
  filters?: "auto" | "always" | "never";
  /** Event `vg-undo`. Bubbles up from a receipt in the list. Cancelable. */
  onUndo?: VgEventHandler<{ action: string; target: string }>;
  /** Event `vg-open`. Bubbles up from a receipt in the list. Cancelable: preventDefault() stops the link from navigating. */
  onOpen?: VgEventHandler<{ href: string }>;
  /** Event `vg-timeline-filter`. The user changed search or filters. */
  onFilter?: VgEventHandler<{ query?: string; [key: string]: unknown }>;
}
export type VgTimelineProps = VgHostProps<VgTimelineOwn, VgTimelineElement>;

/** The `<vg-timeline>` element, for a ref: `useRef<VgTimelineElement>(null)`. It has no methods of its own. */
export type VgTimelineElement = HTMLElement;

const spec = {
  tag: "vg-timeline",
  load: () => import("./kit/agent/timeline.js"),
  events: { onUndo: "vg-undo", onOpen: "vg-open", onFilter: "vg-timeline-filter" },
  properties: ["receipts", "pending"],
} as const;

export function VgTimeline(props: VgTimelineProps) {
  return <VgHost element={spec} {...props} />;
}
