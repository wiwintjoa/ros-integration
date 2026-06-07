let ws: WebSocket | null = null;

export function connectTelemetry(onMessage, onClose) {
  const url = import.meta.env.VITE_WS_URL;

  if (!url) {
    throw new Error("VITE_WS_URL is not defined");
  }

  // 🔥 prevent duplicate connections
  if (ws && ws.readyState === WebSocket.OPEN) {
    return ws;
  }

  ws = new WebSocket(url);

  ws.onopen = () => {
    ws?.send(
      JSON.stringify({
        type: "register",
        role: "frontend"
      })
    );
  };

  ws.onmessage = (event) => {
    onMessage(JSON.parse(event.data));
  };

  ws.onclose = () => {
    ws = null; // allow reconnect later
    onClose();
  };

  return ws;
}