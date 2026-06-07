import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import createServer from './server.js';
import createRoutes from './routes/robotRoutes.js';
import { createWebSocketServer } from './websocket/websocketServer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const NODE_ENV = process.env.NODE_ENV || 'development';

// Load environment-specific .env file
const envFile = path.join(__dirname, '..', `.env.${NODE_ENV}`);
dotenv.config({ path: envFile });

// Fallback to .env if specific env file doesn't exist
if (!process.env.PORT) {
  dotenv.config({ path: path.join(__dirname, '..', '.env') });
}

const app = createServer();

const httpServer = http.createServer(app);

const wsManager = createWebSocketServer(httpServer);

app.use(
    '/api/robot',
    createRoutes(wsManager)
);

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(
        `Cloud Backend running on port ${PORT} (${NODE_ENV} mode)`
    );
});