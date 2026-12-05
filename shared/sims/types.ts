import type { Bi } from '../engine/core';

export type Params = Record<string, number | boolean | string>;
export type Control =
  | { type: 'slider'; key: string; label: Bi; min: number; max: number; step: number; value: number; unit?: string; reset?: boolean }
  | { type: 'choice'; key: string; label: Bi; value: number | string; reset?: boolean; options: { value: number | string; label: Bi }[] }
  | { type: 'check'; key: string; label: Bi; value: boolean; reset?: boolean };
export type Mcq = { q: Bi; options: Bi[]; answer: number; explain?: Bi };
export type Word = { en: string; ipa: string; vi: string; ex: Bi };
export type Poe = {
  setup: Params; situation: Bi; predict: Mcq; observe: Bi; explanation: Bi; transfer: Mcq;
};
export type VerifyCase = {
  quantity: Bi; params: Params; until: 'done' | number; unit: string; formula: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  measure: (s: any, p: any) => number; expected: (p: any) => number;
};
/* eslint-disable @typescript-eslint/no-explicit-any */
export type Sim = {
  id: string; grade: number; topic: string;
  /** Môn học (mặc định Vật lí). */
  subject?: 'physics' | 'biology'; title: Bi; summary: Bi;
  controls: Control[]; thumbT?: number; autoplay?: boolean; static?: boolean; runLabel?: Bi; hint?: Bi;
  init: (p: any) => any; step: (s: any, dt: number, p: any) => void; done?: (s: any) => boolean;
  draw: (ctx: CanvasRenderingContext2D, W: number, H: number, s: any, p: any) => void;
  readouts: (s: any, p: any) => { label: Bi; value: number | string; unit: string; d?: number }[];
  describe: (s: any, p: any) => Bi;
  drag?: (x: number, y: number, W: number, H: number, p: any, start: boolean) => Params | null;
  ideas: Bi[]; vocab: Word[]; quiz: Mcq[]; poe?: Poe; verify?: VerifyCase[];
};
