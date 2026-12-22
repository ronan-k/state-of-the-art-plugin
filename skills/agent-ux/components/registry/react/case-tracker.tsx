"use client";
// <vg-case-tracker> for React: Case tracker. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/case-tracker.js. Example:
//   <VgCaseTracker heading="Your cardholder repair" eta="Thursday 7 January" stations={stations} current={2} latest={{ text: "Leather cut and matched", by: "Your assistant" }} />
import { VgHost, type VgHostProps } from "./ux-react";

export interface VgStation {
  label: string;
  detail?: string;
  at?: number | string;
}
export interface VgLatestUpdate {
  text: string;
  at?: number | string;
  by?: string;
}

export interface VgCaseTrackerOwn {
  /** What is being tracked. */
  heading?: string;
  /** Reference the customer can quote. */
  reference?: string;
  /** The expected date in plain words, shown big. */
  eta?: string;
  /** Words before the date. Default "Expected". */
  etaLabel?: string;
  /** In order. */
  stations?: VgStation[];
  /** Index of the station in progress. Default 0. */
  current?: number;
  /** All stations done. */
  finished?: boolean;
  /** The last update. */
  latest?: VgLatestUpdate;
  /** A last reassurance line: what happens if it goes wrong. */
  note?: string;
}
export type VgCaseTrackerProps = VgHostProps<VgCaseTrackerOwn, VgCaseTrackerElement>;

/** The `<vg-case-tracker>` element, for a ref: `useRef<VgCaseTrackerElement>(null)`. It has no methods of its own. */
export type VgCaseTrackerElement = HTMLElement;

const spec = {
  tag: "vg-case-tracker",
  load: () => import("./kit/client/case-tracker.js"),
  properties: ["stations", "latest"],
} as const;

export function VgCaseTracker(props: VgCaseTrackerProps) {
  return <VgHost element={spec} {...props} />;
}
