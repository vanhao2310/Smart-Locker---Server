import mqttClient from '../config/mqtt.js';
import crypto from 'crypto';

import { findCardById, createCard, resetGuestCard, assignCardToUser, assignCardToGuest } from './rfidCardService.js';
import { addLog, findPendingLog, updateLogStatus } from './logService.js';
import { findLockerById, updateLockerBorrow, updateLockerReturn, updateLockerConnectionStatus, createLocker } from './lockerService.js';
import { findUserById } from './userService.js';
import { updateGuestCardId, findGuestById, findGuestByCardId } from './guestService.js';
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
        const { cardId, personalData, lockerId } = data;
        handleBorrowRequest(cardId, personalData, lockerId);
    }
    else if (topic === returnTopic) {
        const { cardId, personalData, lockerId } = data;
        handleReturnRequest(cardId, personalData, lockerId);
    }
    else if (topic === openTopic) {
        const { cardId, personalData, lockerId } = data;
        handleOpenRequest(cardId, personalData, lockerId);
    }
    else if (topic === logTopic) {
        const { cardId, lockerId, action } = data;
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

function handleBorrowRequest(cardId, personalData, lockerId) {
    checkBorrow(cardId, personalData, lockerId)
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

function handleReturnRequest(cardId, personalData, lockerId) {
    checkReturn(cardId, personalData, lockerId)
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

function handleOpenRequest(cardId, personalData, lockerId) {
    checkOpen(cardId, personalData, lockerId)
        .then((isValid) => {
            if (isValid) {
                mqttClient.publish(openTopic + lockerId, JSON.stringify({ cardId: cardId, cmd: "accept" }));
            } else {
                mqttClient.publish(openTopic + lockerId, JSON.stringify({ cardId: cardId, cmd: "reject" }));
            }
        })
        .catch((error) => {
            console.error('Error handling borrow request:', error);
        });
}


async function handleLogRequest(cardId, lockerId, action) {
    try {
        const locker = await findLockerById(lockerId);
        if (!locker) {
            console.error('Locker not found:', lockerId);
            return;
        }

        // Xử lý reset không cần tạo lại log
        if (action.toString().toUpperCase() === 'RESET') {
            return;
        }

        //các hành động khác như OPEN, BORROW, RETURN của user

        // Xác định userType và userId
        let userType = 'UNDEFINE';
        let userId = null;

        // Nếu cardId rỗng, null hoặc "USERNOCARD", lấy userId từ locker (user chưa có thẻ)
        if (!cardId || cardId.trim() === '' || cardId === 'USERNOCARD') {
            if (locker.user_use_type === 'GUEST') {
                userType = 'GUEST';
                userId = locker.user_use;
            } else if (locker.user_use_type === 'USER') {
                userType = 'USER';
                userId = locker.user_use;
            }
        } else {
            // Có cardId, tìm card để xác định userType và userId
            try {
                const card = await findCardById(cardId);
                if (card.cardType === 'USER') {
                    userType = 'USER';
                    userId = card.userId;
                } else if (card.cardType === 'GUEST') {
                    userType = 'GUEST';
                    const guest = await findGuestByCardId(cardId);
                    if (guest) {
                        userId = guest.guest_id;
                    }
                }
            } catch (cardError) {
                // Card không tìm thấy, lấy userId từ locker
                if (locker.user_use_type === 'GUEST') {
                    userType = 'GUEST';
                    userId = locker.user_use;
                } else if (locker.user_use_type === 'USER') {
                    userType = 'USER';
                    userId = locker.user_use;
                }
            }
        }

        // Tìm log PENDING từ mobile app để update thành SUCCESS
        const actionUpper = action.toString().toUpperCase();
        const pendingLog = await findPendingLog(userId, userType, lockerId, actionUpper, 'MOBILE_APP');

        if (pendingLog) {
            // Nếu tìm thấy log PENDING, update thành SUCCESS
            await updateLogStatus(pendingLog.id, 'SUCCESS');
            console.log(`Updated log ${pendingLog.id} from PENDING to SUCCESS`);
        } else {
            // Nếu không tìm thấy log PENDING (action từ RFID card trực tiếp), tạo log mới với status SUCCESS
            await addLog({
                userId: userId,
                userType: userType,
                lockerId: lockerId,
                action: actionUpper,
                method: 'RFID_CARD',
                status: 'SUCCESS'
            });
        }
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

async function checkBorrow(cardId, personalData, lockerId) {
    try {
        // Tìm card
        const card = await findCardById(cardId);
        if (!card) {
            console.error('Card not found:', cardId);
            return false;
        }

        // Kiểm tra thẻ hết hạn chưa (cho cả user và guest)
        const currentDate = new Date();
        if (currentDate > card.expiryDate) {
            console.error('Card is expired:', cardId);
            return false;
        }

        // Kiểm tra thẻ đã được admin kích hoạt chưa (status = ACTIVE)
        if (card.status !== 'ACTIVE') {
            console.error('Card is not active (admin):', cardId);
            return false;
        }

        // Xử lý theo cardType
        if (card.cardType === 'GUEST') {
            // Nếu là thẻ GUEST, kiểm tra guest và personalData
            if (!personalData) {
                console.error('PersonalData is required for GUEST card:', cardId);
                return false;
            }

            // Tìm guest gắn với cardId
            const guest = await findGuestByCardId(cardId);
            if (!guest) {
                console.error('Guest not found for card:', cardId);
                return false;
            }

            // Kiểm tra guest status
            if (guest.status !== 'ACTIVE') {
                console.error('Guest is not active:', guest.guest_id);
                return false;
            }

            // Kiểm tra personalData (hash) với hashData trong database
            // Tạo lại hash từ (fullName, created_at, secret_key) để đối chiếu
            const secretKey = process.env.GUEST_SECRET_KEY || 'default_secret_key';
            const hashInput = `${guest.fullName}_${guest.created_at.toISOString()}_${secretKey}`;
            const expectedHash = crypto.createHash('sha256').update(hashInput).digest('hex');

            if (personalData !== expectedHash && personalData !== guest.hashData) {
                console.error('PersonalData hash mismatch for guest:', guest.guest_id);
                return false;
            }

            // Kiểm tra locker
            const locker = await findLockerById(lockerId);
            if (!locker || locker.status !== 'FREE') {
                console.error('Locker not available:', lockerId);
                return false;
            }

            // Cập nhật locker với guest (user_use = guest_id)
            await updateLockerBorrow(lockerId, guest.guest_id, 'GUEST');

            return true;

        } else if (card.cardType === 'USER') {

            // Nếu là thẻ USER, kiểm tra user
            const userId = card.userId;
            if (!userId) {
                console.error('Card has no userId:', cardId);
                return false;
            }

            const user = await findUserById(userId);
            if (!user) {
                console.error('User not found:', userId);
                return false;
            }

            // Kiểm tra user có tự khóa thẻ không (isLocked = false)
            if (card.isLocked) {
                console.error('Card is locked by user:', cardId);
                return false;
            }

            if (user.isBlock) {
                console.error('User is blocked:', userId);
                return false;
            }

            // Kiểm tra locker
            const locker = await findLockerById(lockerId);
            if (!locker || locker.status !== 'FREE') {
                console.error('Locker not available:', lockerId);
                return false;
            }

            // Cập nhật locker
            await updateLockerBorrow(lockerId, userId);


            return true;
        } else {
            console.error('Unknown card type:', card.cardType);
            return false;
        }

    } catch (error) {
        console.error('Error in checkBorrow:', error);
        return false;
    }
}


async function checkReturn(cardId, personalData, lockerId) {
    try {
        // Tìm card
        const card = await findCardById(cardId);
        if (!card) {
            console.error('Card not found:', cardId);
            return false;
        }

        // Kiểm tra thẻ hết hạn chưa (cho cả user và guest)
        const currentDate = new Date();
        if (currentDate > card.expiryDate) {
            console.error('Card is expired:', cardId);
            return false;
        }

        // Kiểm tra thẻ đã được admin kích hoạt chưa (status = ACTIVE)
        if (card.status !== 'ACTIVE') {
            console.error('Card is not active (admin):', cardId);
            return false;
        }

        // Kiểm tra user có tự khóa thẻ không (isLocked = false)
        if (card.isLocked) {
            console.error('Card is locked by user:', cardId);
            return false;
        }

        // Xử lý theo cardType
        if (card.cardType === 'GUEST') {
            // Nếu là thẻ GUEST, kiểm tra guest và personalData
            if (!personalData) {
                console.error('PersonalData is required for GUEST card:', cardId);
                return false;
            }

            // Tìm guest gắn với cardId
            const guest = await findGuestByCardId(cardId);
            if (!guest) {
                console.error('Guest not found for card:', cardId);
                return false;
            }

            // Kiểm tra personalData (hash) với hashData trong database
            const secretKey = process.env.GUEST_SECRET_KEY || 'default_secret_key';
            const hashInput = `${guest.fullName}_${guest.created_at.toISOString()}_${secretKey}`;
            const expectedHash = crypto.createHash('sha256').update(hashInput).digest('hex');

            if (personalData !== expectedHash && personalData !== guest.hashData) {
                console.error('PersonalData hash mismatch for guest:', guest.guest_id);
                return false;
            }

            // Kiểm tra locker - với guest, có thể kiểm tra locker đang được sử dụng
            const locker = await findLockerById(lockerId);
            if (!locker || locker.status !== 'IN_USE') {
                console.error('Locker is not in use:', lockerId);
                return false;
            }

            //kiểm tra xem đúng người đó đang dùng tủ đó không
            if (locker.user_use !== guest.guest_id) {
                console.error('Locker is not in use by this guest:', lockerId, guest.guest_id);
                return false;
            }

            // Trả tủ
            await updateLockerReturn(lockerId);


            return true;

        } else if (card.cardType === 'USER') {
            // Nếu là thẻ USER, kiểm tra user
            const userId = card.userId;
            if (!userId) {
                console.error('Card has no userId:', cardId);
                return false;
            }

            // Kiểm tra locker - phải đang được user này sử dụng
            const locker = await findLockerById(lockerId);
            if (!locker || locker.user_use !== userId || locker.status !== 'IN_USE') {
                console.error('Locker is not in use by this user:', lockerId, userId);
                return false;
            }

            if (locker.user_use !== userId) {
                console.error('Locker is not in use by this user:', lockerId, userId);
                return false;
            }

            // Trả tủ
            await updateLockerReturn(lockerId);


            return true;
        } else {
            console.error('Unknown card type:', card.cardType);
            return false;
        }

    } catch (error) {
        console.error('Error in checkReturn:', error);
        return false;
    }
}

async function checkOpen(cardId, personalData, lockerId) {
    try {
        // Tìm card
        const card = await findCardById(cardId);
        if (!card) {
            console.error('Card not found:', cardId);
            return false;
        }

        // Kiểm tra thẻ hết hạn chưa (cho cả user và guest)
        const currentDate = new Date();
        if (currentDate > card.expiryDate) {
            console.error('Card is expired:', cardId);
            return false;
        }

        // Kiểm tra thẻ đã được admin kích hoạt chưa (status = ACTIVE)
        if (card.status !== 'ACTIVE') {
            console.error('Card is not active (admin):', cardId);
            return false;
        }

        // Xử lý theo cardType
        if (card.cardType === 'GUEST') {
            // Nếu là thẻ GUEST, kiểm tra guest và personalData
            if (!personalData) {
                console.error('PersonalData is required for GUEST card:', cardId);
                return false;
            }

            // Tìm guest
            const guest = await findGuestById(card.userId);
            if (!guest) {
                console.error('Guest not found for card:', cardId);
                return false;
            }

            // Kiểm tra personalData (hash) với hashData trong database
            const secretKey = process.env.GUEST_SECRET_KEY || 'default_secret_key';
            const hashInput = `${guest.fullName}_${guest.created_at.toISOString()}_${secretKey}`;
            const expectedHash = crypto.createHash('sha256').update(hashInput).digest('hex');

            if (personalData !== expectedHash && personalData !== guest.hashData) {
                console.error('PersonalData hash mismatch for guest:', guest.guest_id);
                return false;
            }

            // Kiểm tra locker - với guest, có thể kiểm tra locker đang được sử dụng
            const locker = await findLockerById(lockerId);
            if (!locker || locker.status !== 'IN_USE') {
                console.error('Locker is not in use:', lockerId);
                return false;
            }

            //kiểm tra xem đúng người đó đang dùng tủ đó không
            if (locker.user_use_type !== 'GUEST' || locker.user_use !== guest.guest_id) {
                console.error('Locker is not in use by this guest:', lockerId, guest.guest_id);
                return false;
            }

            return true;

        } else if (card.cardType === 'USER') {
            // Nếu là thẻ USER, kiểm tra user
            const userId = card.userId;
            if (!userId) {
                console.error('Card has no userId:', cardId);
                return false;
            }

            // Kiểm tra locker - phải đang được user này sử dụng
            const locker = await findLockerById(lockerId);
            if (!locker || locker.user_use !== userId || locker.status !== 'IN_USE') {
                console.error('Locker is not in use by this user:', lockerId, userId);
                return false;
            }

            // Kiểm tra user có tự khóa thẻ không (isLocked = false)
            if (card.isLocked) {
                console.error('Card is locked by user:', cardId);
                return false;
            }

            if (locker.user_use_type !== 'USER' || locker.user_use !== userId) {
                console.error('Locker is not in use by this user:', lockerId, userId);
                return false;
            }

            return true;
        } else {
            console.error('Unknown card type:', card.cardType);
            return false;
        }

    } catch (error) {
        console.error('Error in checkReturn:', error);
        return false;
    }
}


function sendCmdControl(lockerId, cmd) {
    mqttClient.publish(controlTopic + lockerId, cmd);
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

            //kiem tra xem card la loai user hay guest 
            if (card.cardType !== 'GUEST') {
                console.error('Card type mismatch, expected GUEST card:', cardId);
                return;
            }

            // Card đã tồn tại, kiểm tra xem có đang được sử dụng bởi user/guest khác không
            if (card.userId !== null) {
                console.warn('Card is already assigned to a user:', cardId);
                //hủy bỏ gắn thẻ này cho guest và gửi lại yêu cầu
                sendGuestDataToMQTT({
                    guestId: guest.guest_id,
                    fullName: guest.fullName,
                    hashData: guest.hashData
                });
                return;
            }

            //update card cho guest
            await assignCardToGuest(cardId, guest.guest_id);

        } catch (error) {
            // Card chưa tồn tại, tạo mới
            card = await createCard({
                cardId: cardId,
                userId: guest.guest_id,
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

export { sendCmdControl, sendGuestDataToMQTT };