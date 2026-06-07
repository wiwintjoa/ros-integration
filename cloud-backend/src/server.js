import express from 'express';
import cors from 'cors';
import { getConfig } from './controllers/configController.js';

export default function createServer() {
    const app = express();

    // Enable CORS for all routes
    app.use(cors());
    
    app.use(express.json());

    app.get('/health', (req, res) => {
        res.json({
            status: 'ok',
            timestamp: new Date().toISOString()
        });
    });

    app.get('/api/config', getConfig);

    return app;
}