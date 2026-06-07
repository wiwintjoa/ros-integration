import * as ROSLIB from 'roslib';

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

    connect() {
        this.ros = new ROSLIB.Ros({
            url: this.rosbridgeUrl
        });

        this.ros.on('connection', () => {
            console.log('Connected to ROS bridge server');

            // Re-subscribe after reconnect
            if (this.poseCallback) {
                this.subscribePose(this.poseCallback);
            }

            if (this.batteryCallback) {
                this.subscribeBattery(this.batteryCallback);
            }

            // Re-create publisher after reconnect
            this.createCommandPublisher();
        });

        this.ros.on('close', () => {
            console.log(
                'Connection to ROS bridge server closed. Retrying in 5 seconds...'
            );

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

    subscribePose(callback) {
        this.poseCallback = callback;

        this.poseTopic = new ROSLIB.Topic({
            ros: this.ros,
            name: '/pose',
            messageType: 'geometry_msgs/Pose'
        });

        this.poseTopic.subscribe(callback);

        return this.poseTopic;
    }

    subscribeBattery(callback) {
        this.batteryCallback = callback;

        this.batteryTopic = new ROSLIB.Topic({
            ros: this.ros,
            name: '/battery_percentage',
            messageType: 'std_msgs/Float64'
        });

        this.batteryTopic.subscribe(callback);

        return this.batteryTopic;
    }

    createCommandPublisher() {
        this.commandPublisher = new ROSLIB.Topic({
            ros: this.ros,
            name: '/cmd',
            messageType: 'std_msgs/String'
        });

        return this.commandPublisher;
    }

    getCommandPublisher() {
        return this.commandPublisher;
    }
}

export default RosClient;