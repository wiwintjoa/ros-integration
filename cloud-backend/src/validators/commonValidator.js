import { z } from "zod";

export const commandSchema = z.object({
    command: z.enum([
        "FORWARD",
        "BACKWARD",
        "LEFT",
        "RIGHT",
        "STOP"
    ]),
    speed: z.number().min(0).max(1).optional()
});