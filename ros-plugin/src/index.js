import dotenv from 'dotenv';
import RosClient from './rosClient.js';
import BackendClient from './backendClient.js';
import TelemetryService from './telemetryService.js';
import { publishCommand } from './commandService.js';

dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
    'ROBOT_ID',
    'ROSBRIDGE_URL',
    'BACKEND_WS_URL'
];

for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        console.error(`Missing required environment variable: ${envVar}`);
        process.exit(1);
    }
}

const robotId = process.env.ROBOT_ID;

// Initialize services
const telemetryService = new TelemetryService(robotId);
const backendClient = new BackendClient(process.env.BACKEND_WS_URL);
const rosClient = new RosClient(process.env.ROSBRIDGE_URL);

try {
    // Connect to ROS Bridge
    rosClient.connect();

    // Subscribe to robot pose telemetry
    rosClient.subscribePose((msg) => {
        telemetryService.updatePose(
            msg.position,
            msg.orientation
        );

        backendClient.sendTelemetry(
            telemetryService.getTelemetry()
        );
    });

    // Subscribe to robot battery telemetry
    rosClient.subscribeBattery((msg) => {
        telemetryService.updateBattery(msg.data);

        backendClient.sendTelemetry(
            telemetryService.getTelemetry()
        );
    });

    // Create ROS command publisher
    const commandPublisher = rosClient.createCommandPublisher();

    // Handle commands received from backend
    backendClient.onCommand((command) => {
        publishCommand(commandPublisher, command);
    });

    console.log(`ROS Plugin started for robot ${robotId}`);

} catch (error) {
    console.error('Failed to start ROS Plugin:', error);
    process.exit(1);
}