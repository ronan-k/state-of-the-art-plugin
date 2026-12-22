"use client";
// <vg-empty> for React: Empty state. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: states/empty.js. Example:
//   <VgEmpty variant="first-use" heading="No refund requests yet" actionLabel="Import refund requests" onAction={importRequests} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgEmptyOwn {
  /** Default "first-use". */
  variant?: "first-use" | "no-results" | "cleared" | "no-access";
  /** Why it is empty, as a statement: "No refund requests yet". */
  heading?: string;
  /** What will appear here or what to do next. Children override it. */
  message?: string;
  /** no-results: the active filters, each removable. */
  filters?: Array<string | { id: string; label: string; value?: string }>;
  /** Label of the primary action. */
  actionLabel?: string;
  /** Label of a quieter second action. */
  secondaryLabel?: string;
  /** No line drawing. */
  plain?: boolean;
  /** Heading level for the document outline. Default 3. */
  level?: number;
  /** Event `vg-action`. */
  onAction?: VgEventHandler<{ variant: string }>;
  /** Event `vg-secondary`. */
  onSecondary?: VgEventHandler<{ variant: string }>;
  /** Event `vg-clear-filters`. */
  onClearFilters?: VgEventHandler<{ filters: unknown[] }>;
  /** Event `vg-remove-filter`. */
  onRemoveFilter?: VgEventHandler<{ filter: unknown }>;
}
export type VgEmptyProps = VgHostProps<VgEmptyOwn, VgEmptyElement>;

/** The `<vg-empty>` element, for a ref: `useRef<VgEmptyElement>(null)`. It has no methods of its own. */
export type VgEmptyElement = HTMLElement;

const spec = {
  tag: "vg-empty",
  load: () => import("./kit/states/empty.js"),
  events: { onAction: "vg-action", onSecondary: "vg-secondary", onClearFilters: "vg-clear-filters", onRemoveFilter: "vg-remove-filter" },
  properties: ["filters"],
} as const;

export function VgEmpty(props: VgEmptyProps) {
  return <VgHost element={spec} {...props} />;
}
