import express from 'express';
import { commandSchema } from '../validators/commonValidator.js';
import { getRobotState } from '../controllers/robotController.js';

/**
 * Create robot routes with WebSocket manager for real-time communication
 * @param {Object} wsManager - WebSocket manager for sending commands to ROS plugin
 * @returns {express.Router} - Express router with robot endpoints
 */
export default function createRobotRoutes(wsManager) {
    const router = express.Router();

    /**
     * GET /api/robot/state
     * Returns the current state of the robot
     */
    router.get("/state", getRobotState);

    /**
     * POST /api/robot/command
     * Sends a command to the robot via ROS plugin
     * 
     * Request body:
     * {
     *   "command": "FORWARD|BACKWARD|LEFT|RIGHT|STOP",
     *   "robotId": "robot-123" (optional)
     * }
     */
    router.post("/command", (req, res) => {
        const result = commandSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                error: 'Invalid command format',
                details: result.error.issues.map(issue => ({
                    path: issue.path.join('.'),
                    message: issue.message
                }))
            });
        }

        try {
            // Enhance command with metadata
            const command = {
                command: result.data.command,
                robotId: result.data.robotId || 'default',
                timestamp: new Date().toISOString(),
                source: 'http-api'
            };

            // Send command to ROS plugin via WebSocket
            wsManager.sendCommand(command);

            res.json({
                success: true,
                message: `Command '${command.command}' sent to robot`,
                command: {
                    type: command.command,
                    sentAt: command.timestamp
                }
            });

        } catch (err) {
            console.error('Failed to send command to robot:', {
                error: err.message,
                command: result.data,
                timestamp: new Date().toISOString()
            });

            res.status(503).json({
                error: 'Failed to send command to robot',
                message: err.message,
                hint: 'Ensure the ROS plugin is connected to the backend'
            });
        }
    });

    return router;
}