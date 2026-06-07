import express from 'express';
import { commandSchema } from '../validators/commonValidator.js';
import { getRobotState } from '../controllers/robotController.js';

export default function(routerClient) {
    const router = express.Router();

    router.get("/state", getRobotState);

    router.post("/command", (req, res) => {
        const result = commandSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                error: result.error.issues
            });
        }

        try {
            routerClient.sendCommand(result.data);

            res.json({
                success: true
            });
        } catch (err) {
            res.status(503).json({
                error: err.message
            });
        }
    });

    return router;
}