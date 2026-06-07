import { useEffect, useState } from "react";
import { sendCommand } from "./services/api";
import { useRobotTelemetry } from "./hooks/useRobotTelemetry";
import RobotCanvas from "./components/RobotCanvas";
import BatteryIndicator from "./components/BatteryIndicator";
import StatusBadge from "./components/StatusBadge";

function App() {
  const {
    telemetry,
    loading,
    error,
    stale,
  } = useRobotTelemetry();

  const [apiError, setApiError] =
    useState("");

  useEffect(() => {
    const handleKeyDown = async (
      event: KeyboardEvent
    ) => {
      const map: Record<
        string,
        string
      > = {
        w: "FORWARD",
        a: "LEFT",
        s: "BACKWARD",
        d: "RIGHT",
      };

      const command =
        map[event.key.toLowerCase()];

      if (!command) return;

      try {
        await sendCommand(command);
      } catch {
        setApiError(
          "Failed to send command"
        );
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
  }, []);

  if (loading)
    return <div>Loading...</div>;

  return (
    <div>
      <h1>Robot Dashboard</h1>

      {error && <p>{error}</p>}

      {apiError && <p>{apiError}</p>}

      {telemetry && (
        <>
          <BatteryIndicator
            battery={telemetry.battery}
          />

          <StatusBadge
            stale={stale}
          />

          <RobotCanvas
            x={telemetry.x}
            y={telemetry.y}
          />
        </>
      )}
    </div>
  );
}

export default App;