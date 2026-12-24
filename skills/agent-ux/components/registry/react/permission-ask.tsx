"use client";
// <vg-permission-ask> for React: Permission ask. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/permission-ask.js. Example:
//   <VgPermissionAsk heading="Refund your two bags?" amount={8} what="We send 8 € back to your card" to="Visa ending 4410" undo="You can undo it for 30 minutes" onApprove={approve} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgPermissionAskOwn {
  /** The question, as the customer would say it: "Refund your two bags?". */
  heading?: string;
  /** Amount involved, shown big. Leave unset for none. */
  amount?: number;
  /** ISO currency of the amount. Default "EUR". */
  currency?: string;
  /** What will happen, one sentence. */
  what?: string;
  /** Who it goes to or who is affected: "Visa ending 4410". */
  to?: string;
  /** Whether and how it can be undone. */
  undo?: string;
  /** The undo is impossible: shown as a caution. */
  final?: boolean;
  /** Why the assistant is asking. */
  reason?: string;
  /** Label of the main button. Default "Yes, do it". */
  approveLabel?: string;
  /** Default "pending". */
  status?: "pending" | "approved" | "declined";
  /** Event `vg-approve`. Cancelable. Send the approval to your server here: the component only changes its own status. */
  onApprove?: VgEventHandler<{ amount: number; currency: string }>;
  /** Event `vg-decline`. Cancelable. */
  onDecline?: VgEventHandler<{ amount: number; currency: string }>;
  /** Event `vg-change`. The customer pressed "Change something". */
  onChangeRequest?: VgEventHandler<{ amount: number; what: string }>;
}
export type VgPermissionAskProps = VgHostProps<VgPermissionAskOwn, VgPermissionAskElement>;

/** The `<vg-permission-ask>` element, for a ref: `useRef<VgPermissionAskElement>(null)`. It has no methods of its own. */
export type VgPermissionAskElement = HTMLElement;

const spec = {
  tag: "vg-permission-ask",
  load: () => import("./kit/client/permission-ask.js"),
  events: { onApprove: "vg-approve", onDecline: "vg-decline", onChangeRequest: "vg-change" },
} as const;

export function VgPermissionAsk(props: VgPermissionAskProps) {
  return <VgHost element={spec} {...props} />;
}
