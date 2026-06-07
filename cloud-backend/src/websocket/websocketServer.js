import { WebSocketServer, WebSocket } from 'ws';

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
                        rosClients.add(ws);
                        console.log('ROS Plugin registered');
                    }

                    if (data.role === 'frontend') {
                        frontendClients.add(ws);
                        console.log('Frontend registered');
                    }

                    return;
                }

                if (data.type === 'telemetry') {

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
            rosClients.delete(ws);
            frontendClients.delete(ws);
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