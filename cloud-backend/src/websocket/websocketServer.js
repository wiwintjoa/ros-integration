import { WebSocketServer, WebSocket } from 'ws';
import robotStateService from '../services/robotStateService.js';

const rosClients = new Set();
const frontendClients = new Set();

/**
 * Create WebSocket server for real-time communication
 * between frontend, backend, and ROS plugin
 * 
 * Handles three message types:
 * - register: Register client as 'ros-plugin' or 'frontend'
 * - telemetry: Receive telemetry from ROS plugin, broadcast to frontend
 * - command: (handled by HTTP API, sent via this manager)
 */
export function createWebSocketServer(server) {
    const wss = new WebSocketServer({ server });

    wss.on('connection', (socket) => {
        console.log('New WebSocket connection from client');

        // Track client metadata
        socket.metadata = {
            connectedAt: new Date(),
            role: null,
            messagesReceived: 0
        };

        socket.on('message', (message) => {
            try {
                // Update message count
                socket.metadata.messagesReceived++;

                const data = JSON.parse(message);

                // Handle client registration
                if (data.type === 'register') {
                    if (data.role === 'ros-plugin') {
                        rosClients.add(socket);
                        socket.metadata.role = 'ros-plugin';
                        console.log(`✓ ROS Plugin registered (Total: ${rosClients.size})`);
                    }

                    if (data.role === 'frontend') {
                        frontendClients.add(socket);
                        socket.metadata.role = 'frontend';
                        console.log(`✓ Frontend registered (Total: ${frontendClients.size})`);
                    }

                    return;
                }

                // Handle telemetry updates
                if (data.type === 'telemetry') {
                    const telemetry = data.payload;

                    // Update internal robot state
                    robotStateService.update(telemetry);

                    console.log('📊 Telemetry received:', {
                        robot: telemetry.robotId,
                        battery: telemetry.battery_percentage,
                        position: { x: telemetry.position.x, y: telemetry.position.y },
                        timestamp: telemetry.timestamp
                    });

                    // Broadcast telemetry to all connected frontend clients
                    let broadcastCount = 0;
                    for (const client of frontendClients) {
                        if (client.readyState === WebSocket.OPEN) {
                            try {
                                client.send(
                                    JSON.stringify({
                                        type: 'telemetry',
                                        payload: telemetry
                                    })
                                );
                                broadcastCount++;
                            } catch (err) {
                                console.error('Failed to send telemetry to frontend:', err.message);
                            }
                        }
                    }

                    if (broadcastCount === 0) {
                        console.warn('⚠️  No frontend clients available to receive telemetry');
                    }

                    return;
                }

                // Log unknown message types
                console.warn(`Unknown message type: ${data.type}`);

            } catch (err) {
                console.error('WebSocket message parsing error:', {
                    error: err.message,
                    clientRole: socket.metadata?.role || 'unknown',
                    messagesReceived: socket.metadata?.messagesReceived || 0,
                    timestamp: new Date().toISOString()
                });
            }
        });

        socket.on('close', () => {
            const role = socket.metadata?.role || 'unknown';
            const connectionDuration = Date.now() - socket.metadata?.connectedAt;

            rosClients.delete(socket);
            frontendClients.delete(socket);

            console.log(`Client disconnected (${role}):`, {
                duration: `${(connectionDuration / 1000).toFixed(1)}s`,
                rosPluginsConnected: rosClients.size,
                frontendsConnected: frontendClients.size,
                messagesProcessed: socket.metadata?.messagesReceived || 0
            });
        });

        socket.on('error', (error) => {
            console.error('WebSocket error:', {
                message: error.message,
                clientRole: socket.metadata?.role || 'unknown',
                timestamp: new Date().toISOString()
            });
        });
    });

    console.log('WebSocket server created and listening for connections');

    return {
        /**
         * Send a command to all connected ROS plugins
         * @param {Object} command - Command object
         */
        sendCommand(command) {
            let sentCount = 0;

            for (const client of rosClients) {
                if (client.readyState === WebSocket.OPEN) {
                    try {
                        client.send(
                            JSON.stringify({
                                type: 'command',
                                payload: command
                            })
                        );
                        sentCount++;
                    } catch (err) {
                        console.error('Failed to send command to ROS plugin:', err.message);
                    }
                }
            }

            if (sentCount === 0) {
                console.warn('⚠️  No ROS plugin clients available to receive command');
            } else {
                console.log(`📤 Command sent to ${sentCount} ROS plugin(s):`, {
                    command: command.command,
                    robot: command.robotId,
                    timestamp: command.timestamp
                });
            }

            return sentCount;
        },

        /**
         * Get current connection statistics
         */
        getStats() {
            return {
                rosPlugins: rosClients.size,
                frontends: frontendClients.size,
                totalConnections: rosClients.size + frontendClients.size
            };
        }
    };
}