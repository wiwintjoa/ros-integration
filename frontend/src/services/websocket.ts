import { getConfig } from './config';

let ws: WebSocket | null = null;
let wsPromise: Promise<WebSocket> | null = null;

export async function connectTelemetry(onMessage, onClose) {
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
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: "register",
              role: "frontend"
            })
          );
        }
        wsPromise = null; // Clear the promise cache
        resolve(ws);
      };

      ws.onmessage = (event) => {
        try {
          onMessage(JSON.parse(event.data));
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