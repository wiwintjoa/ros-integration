import { getConfig } from './config';
import type { RobotTelemetry } from '../types/robot';

let ws: WebSocket | null = null;
let wsPromise: Promise<WebSocket> | null = null;

function normalizeTelemetry(message: unknown): RobotTelemetry | null {
  if (
    !message ||
    typeof message !== "object" ||
    !("type" in message) ||
    message.type !== "telemetry" ||
    !("payload" in message)
  ) {
    return null;
  }

  const payload = message.payload as {
    position?: {
      x?: number;
      y?: number;
    };
    battery_percentage?: number;
    timestamp?: string;
  };

  return {
    x: Number(payload.position?.x) || 0,
    y: Number(payload.position?.y) || 0,
    battery: Number(payload.battery_percentage) || 0,
    timestamp: payload.timestamp
      ? new Date(payload.timestamp).getTime()
      : Date.now()
  };
}

export async function connectTelemetry(
  onMessage: (telemetry: RobotTelemetry) => void,
  onClose: () => void
) {
  // If already connecting, return the existing promise
  if (wsPromise) {
    return wsPromise;
  }

  // If already connected, return the existing WebSocket
  if (ws && ws.readyState === WebSocket.OPEN) {
    return ws;
  }

  wsPromise = new Promise(async (resolve, reject) => {
    try {
      const config = await getConfig();
      const url = config.wsUrl;

      if (!url) {
        throw new Error("WebSocket URL is not configured");
      }

      ws = new WebSocket(url);

      ws.onopen = () => {
        // Only send when WebSocket is fully open
        const socket = ws;
        if (socket && socket.readyState === WebSocket.OPEN) {
          socket.send(
            JSON.stringify({
              type: "register",
              role: "frontend"
            })
          );
          wsPromise = null; // Clear the promise cache
          resolve(socket);
        }
      };

      ws.onmessage = (event) => {
        try {
          const telemetry = normalizeTelemetry(JSON.parse(event.data));
          if (telemetry) {
            onMessage(telemetry);
          }
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        wsPromise = null;
        reject(error);
      };

      ws.onclose = () => {
        console.log('WebSocket closed');
        ws = null;
        wsPromise = null;
        onClose();
      };
    } catch (error) {
      wsPromise = null;
      reject(error);
    }
  });

  return wsPromise;
}
