"use client";
// <vg-human-handoff> for React: Human handoff. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/human-handoff.js. Example:
//   <VgHumanHandoff person={{ name: "Ines", role: "Workshop" }} wait="About 4 minutes" summary={["Two bags, one torn"]} onCallback={callBack} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgPerson {
  name: string;
  role?: string;
}

export interface VgHumanHandoffOwn {
  /** Who is coming. */
  person?: VgPerson;
  /** Expected wait in plain words: "About 4 minutes". */
  wait?: string;
  /** Default "queued". */
  status?: "queued" | "joined";
  /** What the person will already know, one line each. */
  summary?: string[];
  /** How many messages are kept for them. */
  kept?: number;
  /** Event `vg-stay`. The customer prefers to keep talking to the assistant. */
  onStay?: VgEventHandler<{ status: "queued" | "joined" }>;
  /** Event `vg-callback`. The customer asks to be called back. */
  onCallback?: VgEventHandler<{}>;
}
export type VgHumanHandoffProps = VgHostProps<VgHumanHandoffOwn, VgHumanHandoffElement>;

/** The `<vg-human-handoff>` element, for a ref: `useRef<VgHumanHandoffElement>(null)`. It has no methods of its own. */
export type VgHumanHandoffElement = HTMLElement;

const spec = {
  tag: "vg-human-handoff",
  load: () => import("./kit/client/human-handoff.js"),
  events: { onStay: "vg-stay", onCallback: "vg-callback" },
  properties: ["person", "summary"],
} as const;

export function VgHumanHandoff(props: VgHumanHandoffProps) {
  return <VgHost element={spec} {...props} />;
}
