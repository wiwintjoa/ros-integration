// Robot Memory Plugin - Telemetry Service

class TelemetryService {
    constructor(robotId) {
        this.telemetry = {
            robotId,
            position: {
                x: 0,
                y: 0,
                z: 0
            },
            orientation: {
                x: 0,
                y: 0,
                z: 0,
                w: 1
            },
            battery_percentage: 0,
            timestamp: new Date().toISOString()
        };
    }

    updatePose(position, orientation = null) {
        this.telemetry.position = {
            x: Number(position.x) || 0,
            y: Number(position.y) || 0,
            z: Number(position.z) || 0
        };

        if (orientation) {
            this.telemetry.orientation = {
                x: Number(orientation.x) || 0,
                y: Number(orientation.y) || 0,
                z: Number(orientation.z) || 0,
                w: Number(orientation.w) || 1
            };
        }

        this.telemetry.timestamp = new Date().toISOString();
    }

    updateBattery(batteryPercentage) {
        this.telemetry.battery_percentage =
            Number(batteryPercentage) || 0;

        this.telemetry.timestamp = new Date().toISOString();
    }

    getTelemetry() {
        return structuredClone(this.telemetry);
    }
}

export default TelemetryService;
