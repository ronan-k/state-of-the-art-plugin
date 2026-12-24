"use client";
// <vg-did-for-you> for React: What your assistant did. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/did-for-you.js. Example:
//   <VgDidForYou items={items} onUndo={(e) => api.undo(e.detail.id)} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgDidItem {
  id: string;
  at: number | string;
  text: string;
  detail?: string;
  amount?: number;
  currency?: string;
  icon?: string;
  /** Colour of the icon tile. */
  tone?: "ok" | "write" | "costly" | "plain";
  href?: string;
  undoUntil?: number | string;
  noUndoReason?: string;
  status?: "done" | "undone";
}

export interface VgDidForYouOwn {
  /** Default "What your assistant did". */
  heading?: string;
  /** The lines. */
  items?: VgDidItem[];
  /** "Now" in ms for a fixed demo clock. 0: the real time. */
  now?: number;
  /** Event `vg-undo`. Cancelable. */
  onUndo?: VgEventHandler<{ id: string; item: VgDidItem }>;
}
export type VgDidForYouProps = VgHostProps<VgDidForYouOwn, VgDidForYouElement>;

/** The `<vg-did-for-you>` element, for a ref: `useRef<VgDidForYouElement>(null)`. It has no methods of its own. */
export type VgDidForYouElement = HTMLElement;

const spec = {
  tag: "vg-did-for-you",
  load: () => import("./kit/client/did-for-you.js"),
  events: { onUndo: "vg-undo" },
  properties: ["items"],
} as const;

export function VgDidForYou(props: VgDidForYouProps) {
  return <VgHost element={spec} {...props} />;
}
