"use client";
// <vg-receipt> for React: Receipt and undo. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: agent/receipt.js. Example:
//   <VgReceipt action="Refunded order #4821" target="Camille Durand" tier="costly" at={Date.now()} undoUntil={Date.now() + 30 * 60_000} onUndo={() => api.undo(id)} />
import { VgHost, type VgHostProps, type VgEventHandler, type VgTier } from "./ux-react";

export type VgReceiptStatus = "done" | "running" | "undone" | "failed";

export interface VgReceiptOwn {
  /** What was done: "Refunded order #4821". */
  action?: string;
  /** The record, recipient or file touched. */
  target?: string;
  /** Default "write". */
  tier?: VgTier;
  /** Default "done". */
  status?: VgReceiptStatus;
  /** When it happened (ms or ISO). */
  at?: string | number;
  /** Which agent did it. */
  agent?: string;
  /** Link to the changed thing. */
  href?: string;
  /** Undo is offered until this time. Empty: no undo. */
  undoUntil?: string | number;
  /** Why undo is not offered, shown instead of the button. */
  noUndoReason?: string;
  /** What was tried, shown instead of action when status is "failed". */
  attempted?: string;
  /** What the operator changed before approving. */
  edited?: string;
  /** Event `vg-undo`. Cancelable: preventDefault() keeps the receipt as done (for example when your undo call failed). */
  onUndo?: VgEventHandler<{ action: string; target: string }>;
  /** Event `vg-open`. Cancelable: preventDefault() stops the link from navigating. */
  onOpen?: VgEventHandler<{ href: string }>;
}
export type VgReceiptProps = VgHostProps<VgReceiptOwn, VgReceiptElement>;

/** The `<vg-receipt>` element, for a ref: `useRef<VgReceiptElement>(null)`. It has no methods of its own. */
export type VgReceiptElement = HTMLElement;

const spec = {
  tag: "vg-receipt",
  load: () => import("./kit/agent/receipt.js"),
  events: { onUndo: "vg-undo", onOpen: "vg-open" },
} as const;

export function VgReceipt(props: VgReceiptProps) {
  return <VgHost element={spec} {...props} />;
}
