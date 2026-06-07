import express from 'express';

export default function createServer() {
    const app = express();

    app.use(express.json());

    app.get('/health', (req, res) => {
        res.json({
            status: 'ok',
            timestamp: new Date().toISOString()
        });
    });

    return app;
}