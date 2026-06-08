import { useEffect, useState } from "react";
import { sendCommand } from "./services/api";
import { useRobotTelemetry } from "./hooks/useRobotTelemetry";
import RobotCanvas from "./components/RobotCanvas";
import BatteryIndicator from "./components/BatteryIndicator";
import StatusBadge from "./components/StatusBadge";
import "./App.css"

function App() {
  const {
    telemetry,
    loading,
    error,
    stale,
    refreshTelemetry,
  } = useRobotTelemetry();

  const [apiError, setApiError] = useState("");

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
        window.setTimeout(() => {
          void refreshTelemetry();
        }, 700);
        setApiError(""); // Clear error on success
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
    return (
      <div className="dashboard">
        <h1>Robot Dashboard</h1>
        <div className="loading-message">
          Loading telemetry data...
        </div>
      </div>
    );

  return (
    <div className="dashboard">
      <h1>Robot Dashboard</h1>

      {error && (
        <div className="error-message">
          <strong>Error</strong>
          {error}
        </div>
      )}

      {apiError && (
        <div className="error-message">
          <strong>Command Error</strong>
          {apiError}
        </div>
      )}

      {telemetry && (
        <>
          <div className="dashboard-grid">
            <div className="dashboard-section">
              <BatteryIndicator
                battery={telemetry.battery}
              />
            </div>

            <div className="dashboard-section">
              <StatusBadge
                stale={stale}
              />
            </div>
          </div>

          <div className="canvas-container">
            <RobotCanvas
              x={telemetry.x}
              y={telemetry.y}
            />
          </div>

          <div className="controls-section">
            <h2>🎮 Controls</h2>
            <p>
              Use keyboard keys to control the robot:
            </p>
            <ul>
              <li>
                <strong>W</strong> - Move Forward
              </li>
              <li>
                <strong>A</strong> - Turn Left
              </li>
              <li>
                <strong>S</strong> - Move Backward
              </li>
              <li>
                <strong>D</strong> - Turn Right
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
