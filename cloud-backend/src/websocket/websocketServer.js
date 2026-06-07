import { WebSocketServer, WebSocket } from 'ws';


const clients = new Set();

export function createWebSocketServer(server) {
    const wss = new WebSocketServer({ server });

    wss.on('connection', (ws) => {
        console.log('ROS Plugin connected');

        clients.add(ws);

        ws.on('message', (message) => {
            try {
                const data = JSON.parse(message.toString());

                if (data.type === 'telemetry') {
                    console.log('Telemetry received:', data.payload);
                }
            } catch (err) {
                console.error(err);
            }
        });

        ws.on('close', () => {
            clients.delete(ws);
        });
    });

    return {
        sendCommand(command) {
            for (const client of clients) {
                if (client.readyState === WebSocket.OPEN) {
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