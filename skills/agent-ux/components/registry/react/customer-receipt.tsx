"use client";
// <vg-customer-receipt> for React: Customer receipt. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/customer-receipt.js. Example:
//   <VgCustomerReceipt heading="Refund sent" amount={8} reference="BNK-5307-R1" arrives="Usually 3 to 5 working days" method="Visa ending 4410" />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgCustomerReceiptOwn {
  /** Default "Done". */
  heading?: string;
  /** Shown big. Leave unset for none. */
  amount?: number;
  /** ISO currency. Default "EUR". */
  currency?: string;
  /** What happened, one sentence. */
  what?: string;
  /** Reference the customer can quote. */
  reference?: string;
  /** When the money arrives, as honestly as it can be said. */
  arrives?: string;
  /** Where it goes: "Visa ending 4410". */
  method?: string;
  /** When it was done (ms or ISO). */
  at?: string | number;
  /** Undo stays open until this time. Empty: no undo. */
  undoUntil?: string | number;
  /** Why there is no undo. */
  noUndoReason?: string;
  /** "Now" for a fixed demo clock; 0: the real time. */
  now?: number;
  /** Default "done". */
  status?: "done" | "undone";
  /** Event `vg-undo`. Cancelable. */
  onUndo?: VgEventHandler<{ reference: string; amount: number }>;
  /** Event `vg-share`. */
  onShare?: VgEventHandler<{ reference: string }>;
  /** Event `vg-save`. */
  onSave?: VgEventHandler<{ reference: string }>;
}
export type VgCustomerReceiptProps = VgHostProps<VgCustomerReceiptOwn, VgCustomerReceiptElement>;

/** The `<vg-customer-receipt>` element, for a ref: `useRef<VgCustomerReceiptElement>(null)`. It has no methods of its own. */
export type VgCustomerReceiptElement = HTMLElement;

const spec = {
  tag: "vg-customer-receipt",
  load: () => import("./kit/client/customer-receipt.js"),
  events: { onUndo: "vg-undo", onShare: "vg-share", onSave: "vg-save" },
} as const;

export function VgCustomerReceipt(props: VgCustomerReceiptProps) {
  return <VgHost element={spec} {...props} />;
}
