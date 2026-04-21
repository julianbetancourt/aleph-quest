import { describe, it, expect, vi } from 'vitest';
import { EventBus } from '@/systems/EventBus';

describe('EventBus', () => {
  it('delivers typed payloads to listeners', () => {
    const bus = new EventBus();
    const listener = vi.fn();
    bus.on('dialogue:start', listener);
    bus.emit('dialogue:start', { treeId: 't1', speakerId: 'mia' });
    expect(listener).toHaveBeenCalledWith({ treeId: 't1', speakerId: 'mia' });
  });

  it('off() removes a listener', () => {
    const bus = new EventBus();
    const listener = vi.fn();
    bus.on('hud:update', listener);
    bus.off('hud:update', listener);
    bus.emit('hud:update', { month: 1 });
    expect(listener).not.toHaveBeenCalled();
  });

  it('once() fires a listener a single time', () => {
    const bus = new EventBus();
    const listener = vi.fn();
    bus.once('sphere:brighten', listener);
    bus.emit('sphere:brighten', { level: 1 });
    bus.emit('sphere:brighten', { level: 2 });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('destroy() removes all listeners', () => {
    const bus = new EventBus();
    const listener = vi.fn();
    bus.on('glossary:term', listener);
    bus.destroy();
    bus.emit('glossary:term', { term: 'burn_rate' });
    expect(listener).not.toHaveBeenCalled();
  });
});
