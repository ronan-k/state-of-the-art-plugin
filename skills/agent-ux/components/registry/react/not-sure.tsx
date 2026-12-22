"use client";
// <vg-not-sure> for React: Not sure. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/not-sure.js. Example:
//   <VgNotSure heard="Send it back" understood="You want a refund" options={readings} onChoose={(e) => pick(e.detail.id)} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgReading {
  id: string;
  title: string;
  detail?: string;
  icon?: string;
}

export interface VgNotSureOwn {
  /** Default "I want to get this right". */
  heading?: string;
  /** What the customer said, quoted. */
  heard?: string;
  /** What the assistant understood, in one sentence. */
  understood?: string;
  /** Two or three readings. */
  options?: VgReading[];
  /** Id of the chosen option, once chosen. */
  chosen?: string;
  /** Event `vg-choose`. Cancelable. */
  onChoose?: VgEventHandler<{ id: string; option: VgReading }>;
  /** Event `vg-person`. The customer asks for a person. */
  onPerson?: VgEventHandler<{}>;
}
export type VgNotSureProps = VgHostProps<VgNotSureOwn, VgNotSureElement>;

/** The `<vg-not-sure>` element, for a ref: `useRef<VgNotSureElement>(null)`. It has no methods of its own. */
export type VgNotSureElement = HTMLElement;

const spec = {
  tag: "vg-not-sure",
  load: () => import("./kit/client/not-sure.js"),
  events: { onChoose: "vg-choose", onPerson: "vg-person" },
  properties: ["options"],
} as const;

export function VgNotSure(props: VgNotSureProps) {
  return <VgHost element={spec} {...props} />;
}
