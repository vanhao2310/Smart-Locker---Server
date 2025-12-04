import mqttClient from '../config/mqtt.js';

import { findCardById, createCard, resetGuestCard, assignCardToUser } from './rfidCardService.js';
import {addLog} from './logService.js';
import { findLockerById, updateLockerBorrow, updateLockerReturn, updateLockerConnectionStatus, createLocker} from './lockerService.js';
import { findUserById } from './userService.js';
import { updateGuestCardId, findGuestById } from './guestService.js';
import { getRegisterRequestById, updateRegisterStatus } from './registerCardService.js';
import handle from 'mqtt/lib/handlers/index';

const borrowTopic = 'locker/borrow/';
const returnTopic = 'locker/return/';
const openTopic = 'locker/open/';
const controlTopic = 'locker/control/';
const logTopic = 'locker/log';
const connectionStatusTopic = 'locker/connection_status';
const guestDataTopic = 'guest/data';
const guestCardTopic = 'guest/card';
const guestResetTopic = 'guest/reset';
const cardRegisterResponseTopic = 'card/register/response';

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
mqttClient.subscribe(guestCardTopic, (err) => {
    if (err) {
        console.error('Failed to subscribe to topic:', err);
    } else {
        console.log('Subscribed to topic: ' + guestCardTopic);
    }
});
mqttClient.subscribe(guestResetTopic, (err) => {
    if (err) {
        console.error('Failed to subscribe to topic:', err);
    } else {
        console.log('Subscribed to topic: ' + guestResetTopic);
    }
});
mqttClient.subscribe(cardRegisterResponseTopic, (err) => {
    if (err) {
        console.error('Failed to subscribe to topic:', err);
    } else {
        console.log('Subscribed to topic: ' + cardRegisterResponseTopic);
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
    else if (topic === guestCardTopic) {
        const { cardId, guestId } = data;
        handleGuestCardUpdate(cardId, guestId);
    }
    else if (topic === guestResetTopic) {
        const { cardId } = data;
        handleGuestCardReset(cardId);
    }
    else if (topic === cardRegisterResponseTopic) {
        const { requestId, userId, cardId } = data;
        handleCardRegisterResponse(requestId, userId, cardId);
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
        let locker = await findLockerById(lockerId);
        if (!locker) {
            //locker chua co => them vao database de cho admin active
            locker = await createLocker({
                lockerId: lockerId,
                location: 'Unknown',
                status: 'FREE',
                connection_status: status,
                user_use: null,
                is_active: false,
                isLocked: false
            });
            console.log('Created Locker',
                'Locker ID:', lockerId,
                'Status:', status.toString()
            )
        } else {
            //locker da co => update connection status
            locker = await updateLockerConnectionStatus(lockerId, status);
            console.log(
                'Locker ID:', lockerId,
                'Status:', status.toString()
            )
        }
        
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

function sendGuestDataToMQTT(guestData) {
    const { guestId, fullName, hashData } = guestData;
    const message = JSON.stringify({
        guestId: guestId,
        fullName: fullName,
        hashData: hashData
    });
    mqttClient.publish(guestDataTopic, message);
    console.log('Published guest data to MQTT:', message);
}

async function handleGuestCardUpdate(cardId, guestId) {
    try {
        // Kiểm tra guest tồn tại
        const guest = await findGuestById(guestId);
        if (!guest) {
            console.error('Guest not found:', guestId);
            return;
        }
        
        // Kiểm tra card đã tồn tại chưa, nếu chưa thì tạo mới
        let card;
        try {
            card = await findCardById(cardId);
            // Card đã tồn tại, kiểm tra xem có đang được sử dụng bởi user/guest khác không
            if (card.userId !== null) {
                console.warn('Card is already assigned to a user:', cardId);
                // Vẫn tiếp tục cập nhật guest với cardId này
            }
        } catch (error) {
            // Card chưa tồn tại, tạo mới
            card = await createCard({
                cardId: cardId,
                userId: null,
                cardType: 'GUEST'
            });
            console.log('Created new GUEST card:', cardId);
        }
        
        // Cập nhật cardId vào guest và chuyển status sang ACTIVE
        await updateGuestCardId(guestId, cardId);
        console.log(
            'Guest ID:', guestId,
            'Card ID:', cardId,
            'Status updated to ACTIVE'
        );
    } catch (error) {
        console.error('Error updating guest card ID:', error);
    }
}

async function handleGuestCardReset(cardId) {
    try {
        if (!cardId) {
            console.error('Card ID is required for guest card reset');
            return;
        }
        
        const result = await resetGuestCard(cardId);
        console.log(
            'Guest card reset via MQTT:',
            'Card ID:', cardId,
            'Message:', result.message,
            'Deleted Guest:', result.deletedGuest ? result.deletedGuest.fullName : 'None'
        );
    } catch (error) {
        console.error('Error resetting guest card via MQTT:', error.message);
        // Không throw error để không ảnh hưởng đến các message khác
    }
}

async function handleCardRegisterResponse(requestId, userId, cardId) {
    try {
        if (!requestId || !userId || !cardId) {
            console.error('Missing required fields in card register response:', { requestId, userId, cardId });
            return;
        }

        // Lấy thông tin request
        const request = await getRegisterRequestById(requestId);
        if (!request) {
            console.error('Register request not found:', requestId);
            return;
        }

        // Kiểm tra request có đúng userId không
        if (request.user_id !== userId) {
            console.error('User ID mismatch in request:', request.user_id, 'vs', userId);
            await updateRegisterStatus(requestId, 'FAILED');
            return;
        }

        // Kiểm tra cardId có trong DB chưa
        let card;
        try {
            card = await findCardById(cardId);
            // Card đã tồn tại
            console.log('Card already exists:', cardId);
            
            // Kiểm tra card này đã có userId chưa
            if (card.userId !== null && card.userId !== userId) {
                // Card đã thuộc về người dùng khác
                console.error('Card already assigned to another user:', cardId, 'Current userId:', card.userId, 'Request userId:', userId);
                await updateRegisterStatus(requestId, 'FAILED');
                return;
            }
            
            // Card chưa có userId hoặc cardType là GUEST
            if (card.userId === null || card.cardType === 'GUEST') {
                // Cập nhật card cho userId và đổi cardType thành USER
                await assignCardToUser(cardId, userId);
                await updateRegisterStatus(requestId, 'SUCCESS');
                console.log('Card assigned to user successfully:', cardId, userId);
            } else if (card.userId === userId) {
                // Card đã là USER và đã có userId giống với userId trong request
                await updateRegisterStatus(requestId, 'SUCCESS');
                console.log('Card already assigned to this user:', cardId, userId);
            } else {
                // Trường hợp này không nên xảy ra vì đã được kiểm tra ở trên, nhưng để an toàn
                await updateRegisterStatus(requestId, 'FAILED');
                console.error('Unexpected error: Card is already a USER card for another user');
            }
        } catch (error) {
            // Card chưa tồn tại, tạo mới
            if (error.message.includes('not found')) {
                console.log('Card not found, creating new card:', cardId);
                card = await createCard({
                    cardId: cardId,
                    userId: userId,
                    cardType: 'USER'
                });
                // Cập nhật status của card thành ACTIVE
                card.status = 'ACTIVE';
                await card.save();
                await updateRegisterStatus(requestId, 'SUCCESS');
                console.log('New card created and assigned to user:', cardId, userId);
            } else {
                console.error('Error handling card register response:', error);
                await updateRegisterStatus(requestId, 'FAILED');
            }
        }
    } catch (error) {
        console.error('Error in handleCardRegisterResponse:', error);
        // Cố gắng cập nhật status thành FAILED nếu có thể
        try {
            if (requestId) {
                await updateRegisterStatus(requestId, 'FAILED');
            }
        } catch (updateError) {
            console.error('Error updating request status to FAILED:', updateError);
        }
    }
}

export {sendCmdControl, sendGuestDataToMQTT};