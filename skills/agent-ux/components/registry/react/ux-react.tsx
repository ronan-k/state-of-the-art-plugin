"use client";
// For React: the one helper every wrapper uses. Tested with Next.js 16 and React 19 only (see registry/README.md).
//
// What it does, and why it is not just <vg-thing {...props}/>:
//  - loads the element's module on the client (a dynamic import), because the kit touches
//    HTMLElement and CSSStyleSheet at load and would crash a server render (Next.js, Remix);
//  - sends strings, numbers and booleans as attributes (kebab-case), so the first paint and SSR output are right;
//    once the element is defined, React 19 itself assigns single-word names (`busy`, `at`) as typed properties;
//  - sends objects, arrays and booleans that default to true as DOM properties, through the ref;
//  - turns `vg-*` CustomEvents into onXxx props (React cannot subscribe to custom event names by itself);
//  - leaves className, style, id, slot, aria-*, data-* and ordinary React handlers alone.
import * as React from "react";

export type VgBrand = "base" | "bonk" | "fern" | "orvelle" | "overprint" | "segfault" | "wobble" | "atlas" | "lapcount";
export type VgTier = "read" | "write" | "costly";

/** One step of a run, as plans, step lists and tool calls exchange it (CONVENTIONS.md, "Shared data shapes"). */
export interface VgStep {
  id: string;
  /** In the user's words: "Search order history". */
  label: string;
  /** Raw tool name: "orders.search". */
  tool?: string;
  tier?: VgTier;
  /** "waiting" means it needs an approval. */
  status?: "pending" | "running" | "done" | "failed" | "skipped" | "waiting";
  /** The real things touched: ["Camille Durand", "order #4821"]. */
  targets?: string[];
  args?: unknown;
  result?: unknown;
  reason?: string;
  startedAt?: string | number;
  durationMs?: number;
  error?: string;
  /** Set when the user approved the step. */
  approval?: "approved" | "edited";
  [key: string]: unknown;
}

/** A resolved approval, matched to its step by stepId. */
export interface VgStepApproval {
  id?: string;
  stepId?: string;
  status?: string;
  [key: string]: unknown;
}

/** What an action starts from or lands on: an element, a Range, a point, or a function that returns one. */
export type VgActSpot = Element | Range | { x: number; y: number } | (() => Element | Range | { x: number; y: number } | null | undefined);

/** One thing an action changes (act/README.md). */
export interface VgActTarget {
  target: VgActSpot;
  /** This target's own source, when it differs. */
  source?: VgActSpot | null;
  /** Makes the change, at the landing. May return a promise, or the element it created. */
  apply?: (el: Element | Range | null, item: VgActItem) => unknown;
  /** Takes it back. null: cannot be undone. */
  undo?: ((el: Element | Range | null, item: VgActItem) => unknown) | null;
  label?: string;
  /** "costly" waits for a yes. Default "write". */
  tier?: VgTier;
  ask?: string;
  into?: boolean;
  data?: unknown;
}

export type VgActTargets = VgActSpot | VgActTarget | Array<VgActSpot | VgActTarget> | NodeListOf<Element> | HTMLCollection;

export interface VgActOptions {
  apply?: VgActTarget["apply"];
  undo?: VgActTarget["undo"];
  tier?: VgTier;
  ask?: string;
  confirm?: (item: VgActItem, run: VgActRun) => boolean | Promise<boolean>;
  /** The announcement at the end. false: none. */
  say?: string | false | ((run: VgActRun) => string);
  unsay?: string | false | ((run: VgActRun) => string);
  /** The <vg-act-layer> to draw on. */
  layer?: HTMLElement;
}

/** One target of a run. */
export interface VgActItem {
  source: VgActSpot | null | undefined;
  target: VgActSpot;
  apply?: VgActTarget["apply"];
  undo: VgActTarget["undo"];
  tier: VgTier;
  label: string;
  ask: string;
  into: boolean;
  data?: unknown;
  status: "todo" | "done" | "failed" | "back" | "skipped";
  /** The element apply() created, if it did. */
  made: Element | null;
  error?: unknown;
}

/** A run in progress, as act() returns it. */
export interface VgActRun {
  status: "playing" | "waiting" | "paused" | "done" | "stopped" | "back";
  items: VgActItem[];
  finished: Promise<VgActRun>;
  readonly moving: boolean;
  readonly canTakeBack: boolean;
  layer: HTMLElement;
  pause(): VgActRun;
  play(): VgActRun;
  approve(): boolean;
  decline(): boolean;
  stop(): Promise<VgActRun>;
  finish(): VgActRun;
  takeBack(): Promise<VgActRun>;
}

/** Something a claim rests on. */
export interface VgSource {
  id: string;
  title: string;
  url?: string;
  kind?: "doc" | "web" | "record" | "file" | "tool";
  snippet?: string;
  retrievedAt?: string | number;
}

/** Handler for a `vg-*` CustomEvent. Events are cancelable where the host may refuse the change: call event.preventDefault(). */
export type VgEventHandler<Detail = unknown> = (event: CustomEvent<Detail>) => void;

/** Props every wrapper accepts: the usual HTML attributes of the host element, plus a ref to it (typed with the element's methods). */
export type VgHostProps<Own, El extends HTMLElement = HTMLElement> = Own &
  Omit<React.HTMLAttributes<HTMLElement>, keyof Own> & {
    ref?: React.Ref<El>;
    children?: React.ReactNode;
  };

export interface VgSpec {
  /** The custom element's tag, for example "vg-receipt". */
  tag: string;
  /** Imports the element's module for its side effect (it calls define()). */
  load: () => Promise<unknown>;
  /** React prop name to DOM event name: { onUndo: "vg-undo" }. */
  events?: Readonly<Record<string, string>>;
  /** React props that must be set as DOM properties: objects, arrays, booleans that default to true. */
  properties?: readonly string[];
  /**
   * Events whose default moves or removes nodes React rendered (a row of your list). The wrapper always refuses that
   * default: your handler changes the state, React changes the page.
   */
  owned?: readonly string[];
}

const PASS_THROUGH = new Set([
  "className", "style", "id", "slot", "hidden", "role", "tabIndex", "title", "lang", "dir", "key", "children", "ref",
]);

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

export function VgHost({
  // Not `spec`: <vg-surface> has a prop of that name, and the caller's props are spread after this one.
  element: spec,
  ref,
  children,
  ...props
}: { element: VgSpec; ref?: React.Ref<HTMLElement>; children?: React.ReactNode } & Record<string, unknown>) {
  const el = React.useRef<HTMLElement | null>(null);
  const handlers = React.useRef<Record<string, unknown>>({});
  const events = spec.events ?? {};
  const properties = spec.properties ?? [];

  // Load the element's module once, on the client.
  React.useEffect(() => {
    void spec.load();
  }, [spec]);

  // Latest handlers, read by the listeners below (so a new function each render does not resubscribe).
  for (const prop of Object.keys(events)) handlers.current[prop] = props[prop];

  // One listener per event name, for the life of the element.
  React.useEffect(() => {
    const node = el.current;
    if (!node) return;
    const off: Array<() => void> = [];
    for (const [prop, type] of Object.entries(events)) {
      const listener = (e: Event) => {
        if (spec.owned?.includes(type)) e.preventDefault();
        (handlers.current[prop] as VgEventHandler | undefined)?.(e as CustomEvent);
      };
      node.addEventListener(type, listener);
      off.push(() => node.removeEventListener(type, listener));
    }
    return () => off.forEach((f) => f());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec]);

  // A tag or a notice takes itself out of the page once its exit has played. React rendered that node and will look
  // for it when it unmounts, so here it is hidden instead, until your state drops it.
  React.useLayoutEffect(() => {
    const node = el.current;
    if (node) node.remove = () => node.style.setProperty("display", "none", "important");
  }, []);

  // Properties: assigned after every render, only when the value changed (the kit renders on assignment).
  React.useLayoutEffect(() => {
    const node = el.current as (HTMLElement & Record<string, unknown>) | null;
    if (!node) return;
    for (const name of properties) {
      const value = props[name];
      if (value !== undefined && node[name] !== value) node[name] = value;
    }
  });

  const attrs: Record<string, unknown> = {
    ref: (node: HTMLElement | null) => {
      el.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.RefObject<HTMLElement | null>).current = node;
    },
  };
  for (const [key, value] of Object.entries(props)) {
    if (key in events || properties.includes(key) || value === undefined || value === null) continue;
    if (PASS_THROUGH.has(key) || key.startsWith("aria-") || key.startsWith("data-") || /^on[A-Z]/.test(key)) {
      attrs[key] = value;
    } else {
      // The raw value, not String(value): once the element is defined, React 19 assigns a name the element
      // owns (`busy`, `at`) as a DOM property, and the string "" would turn `busy={true}` into false.
      // Before that (and on the server) React writes the attribute: true as "", false removed, numbers as text.
      attrs[kebab(key)] = value;
    }
  }
  return React.createElement(spec.tag, attrs, children);
}
