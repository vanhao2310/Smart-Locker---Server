import mqttClient from '../config/mqtt.js';

import { findCardById } from './rfidCardService.js';
import {addLog} from './logService.js';
import { findLockerById, updateLockerBorrow, updateLockerReturn, updateLockerConnectionStatus} from './lockerService.js';
import { findUserById } from './userService.js';
import handle from 'mqtt/lib/handlers/index';

const borrowTopic = 'locker/borrow/';
const returnTopic = 'locker/return/';
const openTopic = 'locker/open/';
const controlTopic = 'locker/control/';
const logTopic = 'locker/log';
const connectionStatusTopic = 'locker/connection_status';

// setup the callbacks
mqttClient.on('connect', function () {
    console.log('Connected to MQTT broker');
});

mqttClient.on('error', function (error) {
    console.log('Error: ' + error.message);
});

//subscribe to topics
mqttClient.subscribe(borrowTopic, (err) => {
    if (err) {
        console.error('Failed to subscribe to topic:', err);
    } else {
        console.log('Subscribed to topic: ' + borrowTopic);
    }
});
mqttClient.subscribe(returnTopic, (err) => {
    if (err) {
        console.error('Failed to subscribe to topic:', err);
    } else {
        console.log('Subscribed to topic: ' + returnTopic);
    }
});
mqttClient.subscribe(openTopic, (err) => {
    if (err) {
        console.error('Failed to subscribe to topic:', err);
    } else {
        console.log('Subscribed to topic: ' + openTopic);
    }
});
mqttClient.subscribe(logTopic, (err) => {
    if (err) {
        console.error('Failed to subscribe to topic:', err);
    } else {
        console.log('Subscribed to topic: ' + logTopic);
    }
});
mqttClient.subscribe(connectionStatusTopic, (err) => {
    if (err) {
        console.error('Failed to subscribe to topic:', err);
    } else {
        console.log('Subscribed to topic: ' + connectionStatusTopic);
    }
});



//handle messages
mqttClient.on('message', async (topic, message) => {
    console.log(`Received message on topic ${topic}: ${message.toString()}`);
    const data = JSON.parse(message.toString());
    console.log('Data received:', data);
    if (topic === borrowTopic) {
        const { cardId, lockerId } = data;
        handleBorrowRequest(cardId, lockerId);
    }
    else if (topic === returnTopic) {
        const { cardId, lockerId } = data;
        handleReturnRequest(cardId, lockerId);
    }
    else if (topic === openTopic) {
        const { lockerId } = data;
        handleOpenRequest(lockerId);
    }
    else if (topic === logTopic) {
        const {cardId, lockerId, action } = data;
        handleLogRequest(cardId, lockerId, action);
    }
    else if (topic == connectionStatusTopic) {
        const { lockerId, status } = data;
        handleUpdateConnectionStatus(lockerId, status);
    }
});

function handleBorrowRequest(cardId, lockerId) {
    checkBorrow(cardId, lockerId)
        .then((isValid) => {
            if (isValid) {
                mqttClient.publish(borrowTopic + lockerId, JSON.stringify({ cardId: cardId, cmd: "accept" }));
            } else {
                mqttClient.publish(borrowTopic + lockerId, JSON.stringify({ cardId: cardId, cmd: "reject" }));
            }
        })
        .catch((error) => {
            console.error('Error handling borrow request:', error);
        });
}

function handleReturnRequest(cardId, lockerId) {
    checkReturn(cardId, lockerId)
        .then((isValid) => {
            if (isValid) {
                mqttClient.publish(returnTopic + lockerId, JSON.stringify({ cardId: cardId, cmd: "accept" }));
            } else {
                mqttClient.publish(returnTopic + lockerId, JSON.stringify({ cardId: cardId, cmd: "reject" }));
            }
        })
        .catch((error) => {
            console.error('Error handling borrow request:', error);
        });
}

async function handleLogRequest(cardId, lockerId, action) {
    try {
        const card = await findCardById(cardId);
        const locker = await findLockerById(lockerId);
        console.log(
            'Card ID:', cardId,
            'Locker ID:', lockerId,
            'Action:', action.toString().toUpperCase()
        )
        addLog({
            userId: card.userId,
            lockerId: lockerId,
            action: action.toString().toUpperCase(),
        })
    } catch (error) {
        console.error('Error finding locker on handle Log request:', error);
    }
}

async function handleUpdateConnectionStatus(lockerId, status) {
    try {
        const locker = await updateLockerConnectionStatus(lockerId, status);
        console.log(
            'Locker ID:', lockerId,
            'Status:', status.toString()
        )
    } catch (error) {
        console.error('Error updating locker connection status:', error);
    }
}

async function checkBorrow(cardId, lockerId) {
    var userId;
    try {
        const card = await findCardById(cardId);
        if (card) {
            userId = card.userId;
            const currentDate = new Date();
            if (currentDate > card.expiryDate) {
                return false; // Card is expired
            }
            if (card.status !== 'ACTIVE') {
                return false; // Card is not active
            }

        } else {
            return false;
        }
    } catch (error) {
        console.error('Error finding card:', error);
        return false;
    }
    
    try {
        const user = await findUserById(userId);
        if (user) {
            if (user.isBlock)
                return false;
        } else {
            return false;
        }
    } catch (error) {
        console.error('Error finding user:', error);
        return false;
    }

    try {
        const locker = await findLockerById(lockerId);
        if (!locker || locker.status !== 'FREE') {
            return false;
        }
    } catch (error) {
        console.error('Error finding locker:', error);
        return false;
    }

    try {
        await updateLockerBorrow(lockerId, userId);
    } catch (error) {
        console.error('Error updating locker borrow status:', error);
    }
    return true;
}


async function checkReturn(cardId, lockerId) {
    var userId;
    try {
        const card = await findCardById(cardId);
        if (card) {
            userId = card.userId;
        } else {
            return false;
        }
    } catch (error) {
        console.error('Error finding card:', error);
        return false;
    }

    try {
        const locker = await findLockerById(lockerId);
        if (!locker || locker.user_use !== userId)
            return false;
    } catch (error) {
        console.error('Error finding locker:', error);
        return false;
    }

    try {
        await updateLockerReturn(lockerId);
    } catch (error) {
        console.error('Error updating locker borrow status:', error);
    }
    return true;
}


function sendCmdControl(lockerId, cmd) {
    mqttClient.publish(controlTopic + lockerId,  cmd);
}

export {sendCmdControl};