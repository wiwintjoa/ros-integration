import { useEffect, useState, useRef } from "react";
import { connectTelemetry } from "../services/websocket";
import type { RobotTelemetry } from "../types/robot";

export function useRobotTelemetry() {
  const [telemetry, setTelemetry] =
    useState<RobotTelemetry | null>(null);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] =
    useState<string | null>(null);
  const [lastUpdate, setLastUpdate] =
    useState<number>(new Date().getTime());
  
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initializeWebSocket = async () => {
      try {
        const ws = await connectTelemetry(
          (data) => {
            if (isMounted) {
              setTelemetry(data);
              setLoading(false);
              setLastUpdate(new Date().getTime());
            }
          },
          () => {
            if (isMounted) {
              setError("WebSocket disconnected");
            }
          }
        );
        wsRef.current = ws;
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to connect");
        }
      }
    };

    initializeWebSocket();

    return () => {
      isMounted = false;
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const stale =
    new Date().getTime() - lastUpdate > 5000;

  return {
    telemetry,
    loading,
    error,
    stale,
  };
}