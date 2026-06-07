import robotStateService from '../services/robotStateService.js';

export const getRobotState = (req, res) => {
    res.json(robotStateService.get());
};