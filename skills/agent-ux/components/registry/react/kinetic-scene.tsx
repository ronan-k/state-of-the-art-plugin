"use client";
// <vg-kinetic-scene> for React: Kinetic scene. Tested with Next.js 16 and React 19 only (see registry/README.md).
// Source element: kinetic/scene.js. Example:
//   <VgKineticScene brand="bonk" mood="hurried" usecase="reorder" className="h-[420px] w-full" />
import { VgHost, type VgHostProps, type VgBrand } from "./ux-react";

export type VgKineticMood = "relaxed" | "hurried" | "letdown" | "annoyed";
export type VgKineticUsecase = "reorder" | "party" | "pause" | "swap" | "fitting" | "engrave" | "clone" | "nightly" | "gift" | "tickets" | "train" | "table";

export interface VgKineticSceneOwn {
  /** Start without playing; the Play button starts it. */
  paused?: boolean;
  /** Play once instead of looping. */
  once?: boolean;
  /** Force a brand world instead of reading it from the page (data-brand / data-vg-brand). */
  brand?: VgBrand;
  /** How the user feels. Changes the sentence, the reply and the motion. */
  mood?: VgKineticMood;
  /** A use case other than the refund. */
  usecase?: VgKineticUsecase;
}
export type VgKineticSceneProps = VgHostProps<VgKineticSceneOwn>;

const spec = {
  tag: "vg-kinetic-scene",
  load: () => import("./kit/kinetic/scene.js"),
} as const;

export function VgKineticScene(props: VgKineticSceneProps) {
  return <VgHost element={spec} {...props} />;
}
