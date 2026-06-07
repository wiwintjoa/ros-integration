import { WebSocketServer, WebSocket } from 'ws';
import robotStateService from '../services/robotStateService.js';

const rosClients = new Set();
const frontendClients = new Set();

export function createWebSocketServer(server) {
    const ws = new WebSocketServer({ server });

    ws.on('connection', (socket) => {
        console.log('Client connected');

        socket.on('message', (message) => {
            try {
                const data = JSON.parse(message);

                if (data.type === 'register') {

                    if (data.role === 'ros-plugin') {
                        rosClients.add(socket);
                        console.log('ROS Plugin registered');
                    }

                    if (data.role === 'frontend') {
                        frontendClients.add(socket);
                        console.log('Frontend registered');
                    }

                    return;
                }

                if (data.type === 'telemetry') {

                    robotStateService.update(data.payload);

                    console.log(
                        'Telemetry received:',
                        data.payload
                    );

                    for (const client of frontendClients) {
                        if (
                            client.readyState === WebSocket.OPEN
                        ) {
                            client.send(
                                JSON.stringify({
                                    type: 'telemetry',
                                    payload: data.payload
                                })
                            );
                        }
                    }
                }
            } catch (err) {
                console.error(err);
            }
        });

        socket.on('close', () => {
            rosClients.delete(socket);
            frontendClients.delete(socket);
        });
    });

    return {
        sendCommand(command) {
            for (const client of rosClients) {
                if (
                    client.readyState === WebSocket.OPEN
                ) {
                    client.send(
                        JSON.stringify({
                            type: 'command',
                            payload: command
                        })
                    );
                }
            }
        }
    };
}