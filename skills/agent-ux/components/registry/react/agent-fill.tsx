"use client";
// <vg-agent-fill> for React: Agent fills a form. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/agent-fill.js. Example:
//   <VgAgentFill autoplay fields={fields} onConfirm={(e) => submit(e.detail.values)} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgFillField {
  name: string;
  label: string;
  value: string;
  /** Where the value came from, shown to the customer. */
  source?: string;
  type?: "text" | "textarea";
}

export interface VgAgentFillOwn {
  /** Default "Your assistant is filling this in". */
  heading?: string;
  /** One line under the heading. */
  lede?: string;
  /** The fields to fill. */
  fields?: VgFillField[];
  /** Label of the final button. Default "Looks right". */
  confirmLabel?: string;
  /** Milliseconds per typed character while playing. Default 34. */
  speed?: number;
  /** Start filling as soon as the element is on the page. */
  autoplay?: boolean;
  /** Event `vg-confirm`. Cancelable. */
  onConfirm?: VgEventHandler<{ values: Record<string, string> }>;
}
export type VgAgentFillProps = VgHostProps<VgAgentFillOwn, VgAgentFillElement>;

/** The `<vg-agent-fill>` element, for a ref: `useRef<VgAgentFillElement>(null)`. Its methods exist once the element is defined. */
export interface VgAgentFillElement extends HTMLElement {
  /** Fill the form in front of the customer, field by field. Returns a promise that settles when done. */
  play(): Promise<void>;
}

const spec = {
  tag: "vg-agent-fill",
  load: () => import("./kit/client/agent-fill.js"),
  events: { onConfirm: "vg-confirm" },
  properties: ["fields"],
} as const;

export function VgAgentFill(props: VgAgentFillProps) {
  return <VgHost element={spec} {...props} />;
}
