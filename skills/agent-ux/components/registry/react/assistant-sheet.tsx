"use client";
// <vg-assistant-sheet> for React: Assistant sheet. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: client/assistant-sheet.js. Example:
//   <VgAssistantSheet heading="Bonk assistant" messages={messages} suggestions={["Refund me"]} onSend={(e) => ask(e.detail.text)} />
import { VgHost, type VgHostProps, type VgEventHandler } from "./ux-react";

export interface VgAssistantMessage {
  role: "user" | "agent";
  text: string;
}

export interface VgAssistantSheetOwn {
  /** Name shown on the sheet. Default "Assistant". */
  heading?: string;
  /** Oldest first. */
  messages?: VgAssistantMessage[];
  /** Short replies the customer can tap. */
  suggestions?: string[];
  /** Placeholder of the text field. Default "Message". */
  placeholder?: string;
  /** What the assistant is doing now. Default "idle". */
  state?: "idle" | "listening" | "thinking";
  /** Event `vg-send`. Cancelable. source tells typed from tapped or spoken. */
  onSend?: VgEventHandler<{ text: string; source: string }>;
  /** Event `vg-mic`. Cancelable. Start or stop your speech recognition here. */
  onMic?: VgEventHandler<{ listening: boolean }>;
}
export type VgAssistantSheetProps = VgHostProps<VgAssistantSheetOwn, VgAssistantSheetElement>;

/** The `<vg-assistant-sheet>` element, for a ref: `useRef<VgAssistantSheetElement>(null)`. Its methods exist once the element is defined. */
export interface VgAssistantSheetElement extends HTMLElement {
  /** Add a message (as the customer or the assistant). */
  say(role: "user" | "agent", text: string): void;
}

const spec = {
  tag: "vg-assistant-sheet",
  load: () => import("./kit/client/assistant-sheet.js"),
  events: { onSend: "vg-send", onMic: "vg-mic" },
  properties: ["messages", "suggestions"],
} as const;

export function VgAssistantSheet(props: VgAssistantSheetProps) {
  return <VgHost element={spec} {...props} />;
}
