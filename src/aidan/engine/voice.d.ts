export interface SpeakHandlers {
  onStart?(): void;
  onWord?(index: number): void;
  onEnd?(): void;
  onBlocked?(): void;
}

export interface Voice {
  supported: boolean;
  voices(): string[];
  current(): string | null;
  choose(name: string): void;
  onVoices(listener: () => void): void;
  /** Call inside a click or Enter handler, before any await: Safari needs it */
  unlock(): void;
  speak(text: string, handlers?: SpeakHandlers): void;
  cancel(): void;
}

export function createRobotVoice(options?: { pitch?: number; rate?: number; lang?: string }): Voice;
