import type { Voice } from './voice.js';

export type RGB = [number, number, number];
export type EngineState = 'idle' | 'ask' | 'answer';

export interface Engine {
  /** Rejects if the face can't load */
  loaded: Promise<void>;
  state(): EngineState;
  grains(): number;
  rest(): void;
  think(): void;
  answer(text: string, options?: { speak?: boolean }): Promise<'done' | 'stopped'>;
  setColors(colors: { ink: RGB; think: RGB; answer: RGB }, isDark: boolean): void;
  setSettings(settings: Record<string, number>): void;
  pause(): void;
  resume(): void;
  destroy(): void;
}

/** Throws if the browser has no WebGL */
export function createAidan(canvas: HTMLCanvasElement, options: {
  headUrl: string;
  voice?: Voice | null;
  dark?: boolean;
  colors?: { ink: RGB; think: RGB; answer: RGB };
  onStep?(step: number): void;
  onState?(state: EngineState): void;
  /** Characters of the text spoken so far */
  onProgress?(count: number, text: string): void;
  onVoiceBlocked?(): void;
}): Engine;
