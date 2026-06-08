import WebSocket from 'ws';

class BackendClient {
    constructor(url) {
        this.url = url;
        this.ws = null;
        this.commandCallback = null;
        this.reconnectTimeout = null;

        this.connect();
    }

    connect() {
        this.ws = new WebSocket(this.url);

        this.ws.on('open', () => {
            console.log('Connected to backend server');
            this.ws.send(
                JSON.stringify({
                    type: 'register',
                    role: 'ros-plugin'
                })
            );
        });

        this.ws.on('message', (message) => {
            try {
                const data = JSON.parse(message.toString());

                if (
                    data.type === 'command' &&
                    this.commandCallback
                ) {
                    this.commandCallback(data.payload);
                }
            } catch (error) {
                console.error(
                    'Error parsing message from backend:',
                    error
                );
            }
        });

        this.ws.on('close', () => {
            console.log(
                'Disconnected from backend server. Retrying in 5 seconds...'
            );

            if (!this.reconnectTimeout) {
                this.reconnectTimeout = setTimeout(() => {
                    this.reconnectTimeout = null;
                    this.connect();
                }, 5000);
            }
        });

        this.ws.on('error', (error) => {
            console.error('WebSocket error:', error.message);

            // Properly close the connection on error
            if (this.ws) {
                this.ws.close();
            }
        });
    }

    sendTelemetry(telemetry) {
        if (
            this.ws &&
            this.ws.readyState === WebSocket.OPEN
        ) {
            this.ws.send(
                JSON.stringify({
                    type: 'telemetry',
                    payload: telemetry
                })
            );
        } else {
            console.warn(
                'Backend connection not ready. Telemetry skipped.'
            );
        }
    }

    onCommand(callback) {
        this.commandCallback = callback;
    }
}

export default BackendClient;