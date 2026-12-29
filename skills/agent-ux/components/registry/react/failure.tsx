"use client";
// <vg-failure> for React: Failed run. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: agent/failure.js. Example:
//   <VgFailure failure={failure} onRetry={retryRun} onHandoff={toPerson} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgFailureData {
  title: string;
  error: string | { message: string; detail?: string; code?: string };
  done: string[];
  notDone: string[];
  canResume?: boolean;
  canRetry?: boolean;
  canHandoff?: boolean;
  retryFrom?: number;
  retryLabel?: string;
  /** What could not be confirmed, in words that follow "Not confirmed:". */
  uncertain?: string;
}

export interface VgFailureOwn {
  /** The failure to show. */
  failure?: VgFailureData;
  /** Set by the component when the host accepts an action; the host resets it. */
  state?: "" | "resuming" | "retrying" | "handed-off";
  /** Event `vg-run-resume`. Cancelable. */
  onResume?: VgEventHandler<{ fromStep: number; label?: string }>;
  /** Event `vg-run-retry`. Cancelable. */
  onRetry?: VgEventHandler<{ fromStep: number; label: string }>;
  /** Event `vg-handoff`. Cancelable. */
  onHandoff?: VgEventHandler<{ title: string; done: string[]; notDone: string[]; error: unknown }>;
}
export type VgFailureProps = VgHostProps<VgFailureOwn, VgFailureElement>;

/** The `<vg-failure>` element, for a ref: `useRef<VgFailureElement>(null)`. It has no methods of its own. */
export type VgFailureElement = HTMLElement;

const spec = {
  tag: "vg-failure",
  load: () => import("./kit/agent/failure.js"),
  events: { onResume: "vg-run-resume", onRetry: "vg-run-retry", onHandoff: "vg-handoff" },
  properties: ["failure"],
} as const;

export function VgFailure(props: VgFailureProps) {
  return <VgHost element={spec} {...props} />;
}
