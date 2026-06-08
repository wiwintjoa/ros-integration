import { getConfig } from "./config";
import type { RobotTelemetry } from "../types/robot";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:3000";

async function getApiUrl() {
  try {
    const config = await getConfig();
    return config.apiUrl || API_URL;
  } catch {
    return API_URL;
  }
}

function normalizeRobotState(state: {
  position?: {
    x?: number;
    y?: number;
  };
  battery_percentage?: number;
  timestamp?: string;
}): RobotTelemetry {
  return {
    x: Number(state.position?.x) || 0,
    y: Number(state.position?.y) || 0,
    battery: Number(state.battery_percentage) || 0,
    timestamp: state.timestamp
      ? new Date(state.timestamp).getTime()
      : Date.now()
  };
}

export async function getRobotState() {
  const apiUrl = await getApiUrl();
  const response = await fetch(`${apiUrl}/api/robot/state`);

  if (!response.ok) {
    throw new Error("Failed to fetch robot state");
  }

  const state = await response.json();
  return state ? normalizeRobotState(state) : null;
}

export async function sendCommand(
  command: string
) {
  const apiUrl = await getApiUrl();
  const response = await fetch(
    `${apiUrl}/api/robot/command`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        command,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to send command");
  }

  return response.json();
}
