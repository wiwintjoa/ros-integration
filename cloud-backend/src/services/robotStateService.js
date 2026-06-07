class RobotStateService {
    constructor() {
        this.latestState = null;
    }

    update(state) {
        this.latestState = {
            ...state,
            lastUpdated: new Date().toISOString()
        };
    }

    get() {
        return this.latestState;
    }
}

export default new RobotStateService();