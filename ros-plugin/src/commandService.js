import * as ROSLIB from 'roslib';

const COMMAND_MAP = {
    FORWARD: 'w',
    BACKWARD: 's',
    LEFT: 'a',
    RIGHT: 'd',
    STOP: 'x'
};

function publishCommand(publisher, payload) {
    if (!publisher) {
        console.warn('Publisher is not initialized');
        return;
    }

    const rosCommand = COMMAND_MAP[payload.command];

    if (!rosCommand) {
        console.warn(`Invalid command: ${payload.command}`);
        return;
    }

    publisher.publish(
        new ROSLIB.Message({
            data: rosCommand
        })
    );

    console.log(`Published command: ${rosCommand}`);
}

export { publishCommand };