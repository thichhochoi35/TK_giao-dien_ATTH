import {useEffect, useState} from 'react';
import {SseEventName} from '../types/contract';

export interface SseState {
  connected: boolean;
  lastEventId: string;
  lastHeartbeatAt: number;
  secondsSinceHeartbeat: number;
  isTimedOutOver30s: boolean;
  recentEvents: Array<{id: string; name: SseEventName; at: string; summary: string}>;
}

/**
 * Simulates SSE connection with Last-Event-ID, 15s heartbeat, and strict 30s timeout banner rule (Hồ sơ 00 §9.4).
 */
export function useSSEStream(simulatedDisconnect: boolean, isRegistryLive: boolean) {
  const [lastHeartbeatAt, setLastHeartbeatAt] = useState<number>(() => Date.now());
  const [secondsSinceHeartbeat, setSecondsSinceHeartbeat] = useState<number>(0);
  const [lastEventId, setLastEventId] = useState<string>('evt-sse-0042');
  const [recentEvents, setRecentEvents] = useState<SseState['recentEvents']>([
    {
      id: 'evt-sse-0042',
      name: 'heartbeat',
      at: new Date().toISOString(),
      summary: 'Nhịp kiểm tra kết nối 15 giây',
    },
  ]);

  useEffect(() => {
    const tick = window.setInterval(() => {
      setSecondsSinceHeartbeat(Math.floor((Date.now() - lastHeartbeatAt) / 1000));
    }, 1000);
    return () => window.clearInterval(tick);
  }, [lastHeartbeatAt]);

  useEffect(() => {
    if (simulatedDisconnect || !isRegistryLive) {
      return;
    }
    const hb = window.setInterval(() => {
      const now = Date.now();
      const nextId = `evt-sse-${String(Math.floor(now / 1000) % 10000).padStart(4, '0')}`;
      setLastHeartbeatAt(now);
      setSecondsSinceHeartbeat(0);
      setLastEventId(nextId);
      setRecentEvents((prev) => [
        {id: nextId, name: 'heartbeat', at: new Date(now).toISOString(), summary: 'Nhịp giữ kết nối SSE 15s'},
        ...prev.slice(0, 7),
      ]);
    }, 15000);
    return () => window.clearInterval(hb);
  }, [simulatedDisconnect, isRegistryLive]);

  const isTimedOutOver30s = simulatedDisconnect || secondsSinceHeartbeat > 30;

  return {
    connected: isRegistryLive && !isTimedOutOver30s,
    lastEventId,
    lastHeartbeatAt,
    secondsSinceHeartbeat,
    isTimedOutOver30s,
    recentEvents,
    reconnect: () => {
      setLastHeartbeatAt(Date.now());
      setSecondsSinceHeartbeat(0);
    },
  };
}
