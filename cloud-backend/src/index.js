import http from 'http';
import dotenv from 'dotenv';

import createServer from './server.js';
import createRoutes from './routes/robotRoutes.js';
import { createWebSocketServer } from './websocket/websocketServer.js';

dotenv.config();

const app = createServer();

const httpServer = http.createServer(app);

const wsManager = createWebSocketServer(httpServer);

app.use(
    '/api/robot',
    createRoutes(wsManager)
);

httpServer.listen(process.env.PORT || 3000, '0.0.0.0', () => {
    console.log(
        `Cloud Backend running on port ${process.env.PORT || 3000}`
    );
});