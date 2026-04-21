import { describe, it, expect } from 'vitest';
import { HUDSystem } from '@/systems/HUDSystem';

describe('HUDSystem', () => {
  it('seeds from an initial state', () => {
    const sys = new HUDSystem({ month: 1, runwayMonths: 12, morale: 5 });
    expect(sys.state()).toEqual({ month: 1, runwayMonths: 12, morale: 5 });
  });

  it('apply() merges partial updates', () => {
    const sys = new HUDSystem({ month: 1, runwayMonths: 12, morale: 5 });
    sys.apply({ month: 3 });
    expect(sys.state().month).toBe(3);
    expect(sys.state().runwayMonths).toBe(12);
  });

  it('clamps morale to 0..10', () => {
    const sys = new HUDSystem({ month: 1, runwayMonths: 12, morale: 5 });
    sys.apply({ morale: 99 });
    expect(sys.state().morale).toBe(10);
    sys.apply({ morale: -3 });
    expect(sys.state().morale).toBe(0);
  });
});
