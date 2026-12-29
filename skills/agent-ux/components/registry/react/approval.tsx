"use client";
// <vg-approval> for React: Approval gate. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: agent/approval.js. Example:
//   <VgApproval approval={approval} enforcedBy="Finance API" approveLabel="Approve refund" onResolve={(e) => api.resolve(e.detail)} />
import { VgHost, type VgHostProps, type VgEventHandler, type VgTier } from "./ux-react";

export interface VgApprovalField {
  name: string;
  label?: string;
  type?: string;
  options?: Array<string | { value: string; label: string }>;
  [key: string]: unknown;
}
export interface VgApprovalData {
  id: string;
  title: string;
  tier: VgTier;
  tool: string;
  args: Record<string, unknown>;
  fields?: VgApprovalField[];
  /** ms since epoch or ISO string */
  expiresAt: number | string;
  status?: "pending" | "approved" | "edited" | "cancelled" | "expired";
  /** What the tool does, in the user's words. */
  toolLabel?: string;
  /** What changes in the world if it runs. */
  consequence?: string;
}
export type VgApprovalDecision = "approve" | "edit" | "cancel" | "expired";

export interface VgApprovalOwn {
  /** The pending approval. */
  approval?: VgApprovalData;
  /** Who refuses the action without this approval, for example "Finance API". */
  enforcedBy?: string;
  /** Label of the approve button. Default "Approve". */
  approveLabel?: string;
  /** ISO currency of money arguments (amount, price, total). `approval.currency` wins. Default "EUR". */
  currency?: string;
  /** Event `vg-approval-resolve`. Cancelable (not when the decision is "expired"). Enforce the approval on your server too: this event is a request, not a permission. */
  onResolve?: VgEventHandler<{ id: string; decision: VgApprovalDecision; args: Record<string, unknown> }>;
}
export type VgApprovalProps = VgHostProps<VgApprovalOwn, VgApprovalElement>;

/** The `<vg-approval>` element, for a ref: `useRef<VgApprovalElement>(null)`. It has no methods of its own. */
export type VgApprovalElement = HTMLElement;

const spec = {
  tag: "vg-approval",
  load: () => import("./kit/agent/approval.js"),
  events: { onResolve: "vg-approval-resolve" },
  properties: ["approval"],
} as const;

export function VgApproval(props: VgApprovalProps) {
  return <VgHost element={spec} {...props} />;
}
