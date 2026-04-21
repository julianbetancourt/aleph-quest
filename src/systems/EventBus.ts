import type { EventPayloads } from '@/constants/events';

type Listener<K extends keyof EventPayloads> = (payload: EventPayloads[K]) => void;

export class EventBus {
  private readonly listeners = new Map<keyof EventPayloads, Set<Listener<never>>>();

  on<K extends keyof EventPayloads>(event: K, listener: Listener<K>): void {
    const existing = this.listeners.get(event);
    if (existing) {
      existing.add(listener as Listener<never>);
      return;
    }
    this.listeners.set(event, new Set([listener as Listener<never>]));
  }

  once<K extends keyof EventPayloads>(event: K, listener: Listener<K>): void {
    const wrapper: Listener<K> = (payload) => {
      this.off(event, wrapper);
      listener(payload);
    };
    this.on(event, wrapper);
  }

  off<K extends keyof EventPayloads>(event: K, listener: Listener<K>): void {
    this.listeners.get(event)?.delete(listener as Listener<never>);
  }

  emit<K extends keyof EventPayloads>(event: K, payload: EventPayloads[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const listener of set) {
      (listener as Listener<K>)(payload);
    }
  }

  destroy(): void {
    this.listeners.clear();
  }
}
