"use client";
// Block: what the end customer sees when an agent acts for them, inside a phone frame:
// a plain-language question first, then the receipt they keep. Tested with Next.js 16 and React 19 only (see registry/README.md).
import { VgPhone } from "./phone";
import { VgPermissionAsk } from "./permission-ask";
import { VgCustomerReceipt } from "./customer-receipt";
import type { VgBrand } from "./ux-react";

export interface ClientRefundScreenProps {
  brand?: VgBrand;
  amount: number;
  currency?: string;
  method: string;
  /** "asking" shows the question; "done" shows the receipt. */
  stage: "asking" | "done";
  reference?: string;
  undoUntil?: number;
  onApprove: () => void;
  onDecline: () => void;
  onUndo: () => void;
}

export function ClientRefundScreen(p: ClientRefundScreenProps) {
  return (
    <VgPhone brand={p.brand ?? "base"} label="Refund request">
      {p.stage === "asking" ? (
        <VgPermissionAsk
          heading="Refund your order?"
          amount={p.amount}
          currency={p.currency}
          what="We send the money back to the card you paid with"
          to={p.method}
          undo="You can undo it for 30 minutes"
          onApprove={p.onApprove}
          onDecline={p.onDecline}
        />
      ) : (
        <VgCustomerReceipt
          heading="Refund sent"
          amount={p.amount}
          currency={p.currency}
          reference={p.reference}
          method={p.method}
          undoUntil={p.undoUntil}
          onUndo={p.onUndo}
        />
      )}
    </VgPhone>
  );
}
