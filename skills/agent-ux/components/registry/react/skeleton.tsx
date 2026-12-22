"use client";
// <vg-skeleton> for React: Loading skeleton. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: states/skeleton.js. Example:
//   <VgSkeleton variant="table" rows={5} columns="2fr 1fr 96px" />
import { VgHost, type VgHostProps } from "./ux-react";

export interface VgSkeletonOwn {
  /** Default "line". */
  variant?: "line" | "text" | "row" | "table" | "box" | "circle";
  /** text: number of lines. Default 3. */
  lines?: number;
  /** row, table: number of rows. Default 3. */
  rows?: number;
  /** table: the grid tracks of the real table, for example "2fr 1fr 96px". */
  columns?: string;
  /** row, table: height of one row in px. Default 48. */
  rowHeight?: number;
  /** line, box, circle: CSS width. */
  width?: string;
  /** box: CSS height. */
  height?: string;
  /** row: hide the avatar circle. */
  noAvatar?: boolean;
}
export type VgSkeletonProps = VgHostProps<VgSkeletonOwn, VgSkeletonElement>;

/** The `<vg-skeleton>` element, for a ref: `useRef<VgSkeletonElement>(null)`. It has no methods of its own. */
export type VgSkeletonElement = HTMLElement;

const spec = {
  tag: "vg-skeleton",
  load: () => import("./kit/states/skeleton.js"),
} as const;

export function VgSkeleton(props: VgSkeletonProps) {
  return <VgHost element={spec} {...props} />;
}
