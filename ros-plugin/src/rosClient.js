// This module handles ROS Bridge connection and topic subscriptions
// Using dynamic import to properly load roslib

let ROSLIB = null;

/**
 * Initialize ROSLIB module
 * This handles the asynchronous loading of the roslib library
 */
async function initROSLIB() {
    if (ROSLIB) {
        return ROSLIB;
    }

    try {
        // Try to import roslib - handles both ESM and CommonJS
        const roslib = await import('roslib');
        
        // roslib might be exported as default or as named export
        ROSLIB = roslib.default || roslib;
        
        if (!ROSLIB || !ROSLIB.Ros) {
            throw new Error('ROSLIB.Ros not found in imported module');
        }
        
        console.log('ROSLIB initialized successfully');
        return ROSLIB;
    } catch (error) {
        console.error('Failed to load roslib:', error.message);
        
        // Fallback: Try to use global ROSLIB if it exists (for browser environments)
        if (typeof window !== 'undefined' && window.ROSLIB) {
            ROSLIB = window.ROSLIB;
            console.log('Using global ROSLIB from window object');
            return ROSLIB;
        }
        
        throw new Error(`Could not initialize ROSLIB: ${error.message}`);
    }
}

class RosClient {
    constructor(rosbridgeUrl) {
        this.rosbridgeUrl = rosbridgeUrl;
        this.ros = null;
        this.reconnectTimeout = null;

        this.poseCallback = null;
        this.batteryCallback = null;

        this.poseTopic = null;
        this.batteryTopic = null;
        this.commandPublisher = null;
    }

    /**
     * Connect to ROS Bridge server
     * Must be called after initROSLIB()
     */
    async connect() {
        if (!ROSLIB) {
            await initROSLIB();
        }

        this.ros = new ROSLIB.Ros({
            url: this.rosbridgeUrl
        });

        this.ros.on('connection', () => {
            console.log('Connected to ROS bridge server');

            if (this.poseCallback && !this.poseTopic) {
                this.subscribePose(this.poseCallback);
            }

            if (this.batteryCallback && !this.batteryTopic) {
                this.subscribeBattery(this.batteryCallback);
            }

            if (!this.commandPublisher) {
                this.createCommandPublisher();
            }
        });

        this.ros.on('close', () => {
            console.log(
                'Connection to ROS bridge server closed. Retrying in 5 seconds...'
            );

            this.poseTopic = null;
            this.batteryTopic = null;
            this.commandPublisher = null;

            if (!this.reconnectTimeout) {
                this.reconnectTimeout = setTimeout(() => {
                    this.reconnectTimeout = null;
                    this.connect();
                }, 5000);
            }
        });

        this.ros.on('error', (error) => {
            console.error('ROS bridge error:', error);
        });
    }

    /**
     * Subscribe to robot pose messages
     */
    subscribePose(callback) {
        if (!ROSLIB) {
            console.error('ROSLIB not initialized');
            return null;
        }

        this.poseCallback = callback;

        if (this.poseTopic) {
            this.poseTopic.unsubscribe();
        }

        this.poseTopic = new ROSLIB.Topic({
            ros: this.ros,
            name: '/pose',
            messageType: 'geometry_msgs/Point'
        });

        this.poseTopic.subscribe(callback);

        return this.poseTopic;
    }

    /**
     * Subscribe to battery status messages
     */
    subscribeBattery(callback) {
        if (!ROSLIB) {
            console.error('ROSLIB not initialized');
            return null;
        }

        this.batteryCallback = callback;

        if (this.batteryTopic) {
            this.batteryTopic.unsubscribe();
        }

        this.batteryTopic = new ROSLIB.Topic({
            ros: this.ros,
            name: '/battery_percentage',
            messageType: 'std_msgs/Float64'
        });

        this.batteryTopic.subscribe(callback);

        return this.batteryTopic;
    }

    /**
     * Create a publisher for robot commands
     */
    createCommandPublisher() {
        if (!ROSLIB) {
            console.error('ROSLIB not initialized');
            return null;
        }

        this.commandPublisher = new ROSLIB.Topic({
            ros: this.ros,
            name: '/cmd',
            messageType: 'std_msgs/String'
        });

        return this.commandPublisher;
    }

    /**
     * Get the command publisher
     */
    getCommandPublisher() {
        return this.commandPublisher;
    }

    /**
     * Disconnect from ROS Bridge
     */
    disconnect() {
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
        }

        if (this.ros) {
            this.ros.close();
        }
    }
}

export default RosClient;
export { initROSLIB };
