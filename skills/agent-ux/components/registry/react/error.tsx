"use client";
// <vg-error> for React: Error state. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: states/error.js. Example:
//   <VgError heading="Couldn't load refund requests" saved="The 3 refunds you approved were sent" attempt={n} retrying={loading} onRetry={reload} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgErrorOwn {
  /** Default "block". */
  variant?: "inline" | "block" | "page";
  /** What happened, in plain words. */
  heading?: string;
  /** Why, and what it means for the user. Children override it. */
  message?: string;
  /** What is safe: "The 3 refunds you approved were sent". */
  saved?: string;
  /** What was lost or not done. */
  notSaved?: string;
  /** Label of the retry button. Default "Try again". */
  retryLabel?: string;
  /** Hide the retry button. */
  noRetry?: boolean;
  /** How many tries have failed so far; the host raises it after each failure. */
  attempt?: number;
  /** Stop retrying automatically after this many failures (0: no limit shown). */
  maxAttempts?: number;
  /** Retry by itself after a backoff wait, with a visible countdown. */
  autoRetry?: boolean;
  /** A retry is in flight: the button cannot be pressed twice. */
  retrying?: boolean;
  /** Another way forward: "Work offline", "Contact Finance". */
  altLabel?: string;
  /** Make the alternative a link. */
  altHref?: string;
  /** Raw error for whoever debugs it. */
  detail?: string;
  /** Reference id support can look up. */
  reference?: string;
  /** The error is the direct result of a user action: announce it at once (role="alert"). */
  alert?: boolean;
  /** Heading level for the document outline. Default 3. */
  level?: number;
  /** Event `vg-retry`. Run your request, then raise attempt or clear retrying. */
  onRetry?: VgEventHandler<{ attempt: number; manual: boolean }>;
  /** Event `vg-alt`. Cancelable. */
  onAlt?: VgEventHandler<{ href: string }>;
}
export type VgErrorProps = VgHostProps<VgErrorOwn, VgErrorElement>;

/** The `<vg-error>` element, for a ref: `useRef<VgErrorElement>(null)`. It has no methods of its own. */
export type VgErrorElement = HTMLElement;

const spec = {
  tag: "vg-error",
  load: () => import("./kit/states/error.js"),
  events: { onRetry: "vg-retry", onAlt: "vg-alt" },
} as const;

export function VgError(props: VgErrorProps) {
  return <VgHost element={spec} {...props} />;
}
