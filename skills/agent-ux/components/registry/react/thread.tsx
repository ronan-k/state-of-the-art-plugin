"use client";
// <vg-thread> for React: Chat thread. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: chat/thread.js. Example:
//   <VgThread className="h-96"><VgMessage role="user" text="Refund my order" /></VgThread>
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgThreadOwn {
  /** Accessible name of the log. Default "Conversation". */
  label?: string;
  /** Event `vg-follow-change`. The thread started or stopped following the bottom. */
  onFollowChange?: VgEventHandler<{ following: boolean }>;
  /** Event `vg-earlier-change`. Whether earlier messages are hidden above the view changed. */
  onEarlierChange?: VgEventHandler<{ earlier: boolean }>;
}
export type VgThreadProps = VgHostProps<VgThreadOwn>;

const spec = {
  tag: "vg-thread",
  load: () => import("./kit/chat/thread.js"),
  events: { onFollowChange: "vg-follow-change", onEarlierChange: "vg-earlier-change" },
} as const;

export function VgThread(props: VgThreadProps) {
  return <VgHost element={spec} {...props} />;
}
