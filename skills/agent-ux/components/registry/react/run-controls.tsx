"use client";
// <vg-run-controls> for React: Run controls. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: agent/run-controls.js. Example:
//   <VgRunControls status={status} label="Refund for order #4821" startedAt={startedAt} onPause={pause} onResume={resume} onStop={stop} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export type VgRunStatus = "running" | "waiting" | "paused" | "stopping" | "stopped" | "finished";

export interface VgRunControlsOwn {
  /** Default "running". "waiting" means held for the user: no clock ticks. */
  status?: VgRunStatus;
  /** With status="waiting": approval | question | plan | budget | failure, or your own words. */
  waitingOn?: string;
  /** What is running: "Refund for order #4821". */
  label?: string;
  /** What stopping does to partial work. */
  partialNote?: string;
  /** Time spent so far in ms; the host updates it. */
  elapsed?: number;
  /** Or when the run started (ms or ISO): the clock then ticks by itself. */
  startedAt?: string | number;
  /** Stick to the bottom of the scrolling area. */
  sticky?: boolean;
  /** Event `vg-run-pause`. Cancelable. */
  onPause?: VgEventHandler<{}>;
  /** Event `vg-run-resume`. Cancelable. */
  onResume?: VgEventHandler<{}>;
  /** Event `vg-run-stop`. Cancelable. */
  onStop?: VgEventHandler<{ reason: "user"; partialNote?: string }>;
}
export type VgRunControlsProps = VgHostProps<VgRunControlsOwn, VgRunControlsElement>;

/** The `<vg-run-controls>` element, for a ref: `useRef<VgRunControlsElement>(null)`. It has no methods of its own. */
export type VgRunControlsElement = HTMLElement;

const spec = {
  tag: "vg-run-controls",
  load: () => import("./kit/agent/run-controls.js"),
  events: { onPause: "vg-run-pause", onResume: "vg-run-resume", onStop: "vg-run-stop" },
} as const;

export function VgRunControls(props: VgRunControlsProps) {
  return <VgHost element={spec} {...props} />;
}
