"use client";
// <vg-presence> for React: Presence orb. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: presence/presence.js. Example:
//   <VgPresence state="acting" label="Searching order history" size={40} />
import { VgHost, type VgHostProps } from "./ux-react";

export type VgPresenceState = "idle" | "listening" | "thinking" | "speaking" | "acting" | "waiting" | "error" | "offline";
export type VgPresenceSize = 16 | 24 | 40 | 96;

export interface VgPresenceOwn {
  /** Default "idle". */
  state?: VgPresenceState;
  /** 0..1 input level (listening) or output level (speaking). Pass raw values. */
  level?: number;
  /** What the state means right now, in plain words. Defaults to the state name. */
  label?: string;
  /** Pixels. Default 24; other values snap to the nearest. */
  size?: VgPresenceSize;
  /** 0..1 progress of the current action when known; leave unset for unknown. */
  progress?: number;
  /** Static pose only: no loop, no level following. */
  still?: boolean;
  /** The label is already written next to the mark: hide it from assistive tech. */
  decorative?: boolean;
}
export type VgPresenceProps = VgHostProps<VgPresenceOwn, VgPresenceElement>;

/** The `<vg-presence>` element, for a ref: `useRef<VgPresenceElement>(null)`. It has no methods of its own. */
export type VgPresenceElement = HTMLElement;

const spec = {
  tag: "vg-presence",
  load: () => import("./kit/presence/presence.js"),
} as const;

export function VgPresence(props: VgPresenceProps) {
  return <VgHost element={spec} {...props} />;
}
