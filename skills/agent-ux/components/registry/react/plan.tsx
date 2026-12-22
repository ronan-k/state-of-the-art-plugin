"use client";
// <vg-plan> for React: Plan preview. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: agent/plan.js. Example:
//   <VgPlan plan={plan} onDecide={(e) => start(e.detail.plan)} />
import { VgHost, type VgHostProps, type VgEventHandler, type VgTier } from "./ux-react";

export interface VgPlanStep {
  id: string;
  label: string;
  tool?: string;
  tier: VgTier;
  status?: "pending" | "running" | "done" | "failed" | "skipped";
  targets?: string[];
}
export interface VgPlanData {
  id: string;
  goal: string;
  steps: VgPlanStep[];
  estimate?: { ms?: number; cost?: number; currency?: string };
}
export type VgPlanDecision = "go" | "manual" | "edit";

export interface VgPlanOwn {
  /** The plan to show. */
  plan?: VgPlanData;
  /** Read-only once the user has chosen. */
  decided?: "" | "go" | "manual";
  /** Edit mode is on. */
  editing?: boolean;
  /** Label of the primary button. Default "Run plan". */
  runLabel?: string;
  /** Event `vg-plan-decide`. Cancelable: preventDefault() keeps the plan undecided. */
  onDecide?: VgEventHandler<{ decision: VgPlanDecision; plan: VgPlanData }>;
}
export type VgPlanProps = VgHostProps<VgPlanOwn, VgPlanElement>;

/** The `<vg-plan>` element, for a ref: `useRef<VgPlanElement>(null)`. It has no methods of its own. */
export type VgPlanElement = HTMLElement;

const spec = {
  tag: "vg-plan",
  load: () => import("./kit/agent/plan.js"),
  events: { onDecide: "vg-plan-decide" },
  properties: ["plan"],
} as const;

export function VgPlan(props: VgPlanProps) {
  return <VgHost element={spec} {...props} />;
}
