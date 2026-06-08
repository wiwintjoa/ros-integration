import { useEffect, useState, useRef } from "react";
import { connectTelemetry } from "../services/websocket";
import { getRobotState } from "../services/api";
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

  const refreshTelemetry = async () => {
    const currentState = await getRobotState();

    if (currentState) {
      setTelemetry(currentState);
      setLoading(false);
      setLastUpdate(new Date().getTime());
    }
  };

  useEffect(() => {
    let isMounted = true;

    const initializeWebSocket = async () => {
      try {
        await refreshTelemetry();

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
    refreshTelemetry,
  };
}
