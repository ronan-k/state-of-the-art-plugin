"use client";
// <vg-waiting> for React: Waiting. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/waiting.js. Example:
//   <VgWaiting heading="Working out your credit" steps={["Checking the outage window", "Computing the credit"]} active={1} />
import { VgHost, type VgHostProps } from "./ux-react";

export interface VgWaitingOwn {
  /** For example "Working out your credit". */
  heading?: string;
  /** One line under the heading. */
  lede?: string;
  /** Steps in the customer's words. */
  steps?: Array<string | { label: string; detail?: string }>;
  /** Index of the step in progress; steps.length means all done. */
  active?: number;
  /** What the customer can do meanwhile. */
  note?: string;
  /** Milliseconds per step while playing (a demo pace). Default 1300. */
  pace?: number;
  /** Start playing when attached. */
  autoplay?: boolean;
}
export type VgWaitingProps = VgHostProps<VgWaitingOwn, VgWaitingElement>;

/** The `<vg-waiting>` element, for a ref: `useRef<VgWaitingElement>(null)`. Its methods exist once the element is defined. */
export interface VgWaitingElement extends HTMLElement {
  /** Walk through the steps at `pace`. Resolves when all are done. */
  play(): Promise<void>;
}

const spec = {
  tag: "vg-waiting",
  load: () => import("./kit/client/waiting.js"),
  properties: ["steps"],
} as const;

export function VgWaiting(props: VgWaitingProps) {
  return <VgHost element={spec} {...props} />;
}
