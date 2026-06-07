import { useEffect, useState } from "react";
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

  useEffect(() => {
    const ws = connectTelemetry(
      (data) => {
        setTelemetry(data);
        setLoading(false);
        setLastUpdate(new Date().getTime());
      },
      () => {
        setError("WebSocket disconnected");
      }
    );

    return () => ws.close();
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