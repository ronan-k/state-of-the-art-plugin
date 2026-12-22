"use client";
// <vg-phone> for React: Phone frame. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/phone.js. Example:
//   <VgPhone brand="bonk" label="Bonk app, refund request"><VgPermissionAsk heading="Refund your two bags?" amount={8} /></VgPhone>
import { VgHost, type VgHostProps, type VgBrand } from "./ux-react";

export interface VgPhoneOwn {
  /** Default "base". */
  brand?: VgBrand;
  /** Default "light". */
  theme?: "light" | "dark";
  /** Size factor of the device: 0.8 on a desktop stage, 1 at full size. */
  scale?: number;
  /** Clock in the status bar ("02:14"). Empty: the current time. */
  time?: string;
  /** What the screen shows, for assistive tech. */
  label?: string;
}
export type VgPhoneProps = VgHostProps<VgPhoneOwn, VgPhoneElement>;

/** The `<vg-phone>` element, for a ref: `useRef<VgPhoneElement>(null)`. It has no methods of its own. */
export type VgPhoneElement = HTMLElement;

const spec = {
  tag: "vg-phone",
  load: () => import("./kit/client/phone.js"),
} as const;

export function VgPhone(props: VgPhoneProps) {
  return <VgHost element={spec} {...props} />;
}
