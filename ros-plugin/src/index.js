import dotenv from 'dotenv';
import RosClient, { initROSLIB } from './rosClient.js';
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

/**
 * Main initialization function
 * Starts the ROS plugin and connects to backend
 */
async function startPlugin() {
    try {
        console.log(`Initializing ROS Plugin for robot: ${robotId}`);

        // Initialize ROSLIB first
        await initROSLIB();
        console.log('ROSLIB module loaded successfully');

        // Initialize services
        const telemetryService = new TelemetryService(robotId);
        const backendClient = new BackendClient(process.env.BACKEND_WS_URL);
        const rosClient = new RosClient(process.env.ROSBRIDGE_URL);

        // Connect to ROS Bridge
        console.log('Connecting to ROS Bridge at:', process.env.ROSBRIDGE_URL);
        await rosClient.connect();

        // Subscribe to robot pose telemetry
        rosClient.subscribePose((msg) => {
            try {
                telemetryService.updatePose(
                    msg,
                    null
                );

                backendClient.sendTelemetry(
                    telemetryService.getTelemetry()
                );
            } catch (error) {
                console.error('Error processing pose message:', error);
            }
        });

        // Subscribe to robot battery telemetry
        rosClient.subscribeBattery((msg) => {
            try {
                telemetryService.updateBattery(msg.data);

                backendClient.sendTelemetry(
                    telemetryService.getTelemetry()
                );
            } catch (error) {
                console.error('Error processing battery message:', error);
            }
        });

        // Create ROS command publisher
        const commandPublisher = rosClient.createCommandPublisher();

        // Handle commands received from backend
        backendClient.onCommand((command) => {
            try {
                publishCommand(commandPublisher, command);
            } catch (error) {
                console.error('Error publishing command:', error);
            }
        });

        console.log(`✓ ROS Plugin started successfully for robot ${robotId}`);
        console.log(`  - Connected to ROS Bridge: ${process.env.ROSBRIDGE_URL}`);
        console.log(`  - Connected to Backend: ${process.env.BACKEND_WS_URL}`);

    } catch (error) {
        console.error('✗ Failed to start ROS Plugin:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down ROS Plugin...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\nTerminating ROS Plugin...');
    process.exit(0);
});

// Start the plugin
startPlugin();
