import type { HUDState } from '@/constants/events';

export class HUDSystem {
  private current: HUDState;

  constructor(initial: HUDState) {
    this.current = { ...initial };
  }

  state(): HUDState {
    return { ...this.current };
  }

  apply(patch: Partial<HUDState>): HUDState {
    const next: HUDState = { ...this.current, ...patch };
    next.morale = clamp(next.morale, 0, 10);
    next.runwayMonths = Math.max(0, next.runwayMonths);
    next.month = Math.max(0, Math.floor(next.month));
    this.current = next;
    return this.state();
  }
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}
