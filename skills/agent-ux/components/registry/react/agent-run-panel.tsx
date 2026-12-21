"use client";
// Block: the operator side of one agent run, in the order the user decides things:
// plan before work, a gate before the costly step, controls while it runs, receipts with undo after.
// Tested with Next.js 16 and React 19 only (see registry/README.md). Pass your own state in; nothing here calls a server.
import { VgPlan, type VgPlanData } from "./plan";
import { VgApproval, type VgApprovalData } from "./approval";
import { VgRunControls, type VgRunStatus } from "./run-controls";
import { VgTimeline, type VgReceiptData } from "./timeline";

export interface AgentRunPanelProps {
  plan: VgPlanData;
  approval?: VgApprovalData;
  status: VgRunStatus;
  receipts: VgReceiptData[];
  onStart: (plan: VgPlanData) => void;
  /** Enforce the decision on your server as well: the gate in the UI is a request, not a permission. */
  onResolve: (id: string, decision: string, args: Record<string, unknown>) => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onUndo: (receipt: { action: string; target: string }) => void;
}

export function AgentRunPanel(p: AgentRunPanelProps) {
  return (
    <div className="grid gap-4">
      <VgPlan plan={p.plan} onDecide={(e) => e.detail.decision === "go" && p.onStart(e.detail.plan)} />
      {p.approval && (
        <VgApproval approval={p.approval} onResolve={(e) => p.onResolve(e.detail.id, e.detail.decision, e.detail.args)} />
      )}
      <VgRunControls status={p.status} label={p.plan.goal} onPause={p.onPause} onResume={p.onResume} onStop={p.onStop} />
      <VgTimeline receipts={p.receipts} onUndo={(e) => p.onUndo(e.detail)} />
    </div>
  );
}
