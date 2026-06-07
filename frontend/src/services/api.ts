const API_URL =
  import.meta.env.VITE_API_URL ||
  "ws://cloud-backend:3000";

export async function sendCommand(
  command: string
) {
  const response = await fetch(
    `${API_URL}/api/robot/command`,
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