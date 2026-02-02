import Card from '../models/rfidCardModel.js'
import { createCard, findCardById, findCardByUserId, findAllCards, updateCardStatus, updateExpiryDateCard, getInactiveCards, activateCard, activateMultipleCards, resetGuestCard, deleteCard, toggleCardLock, updateCardInfo } from '../services/rfidCardService.js'
import { createRegisterRequest, getAllRegisterRequests, getRegisterRequestById, updateRegisterStatus, cancelRegisterRequest } from '../services/registerCardService.js'
import mqttClient from '../config/mqtt.js'

const handleGetAllCards = async (req, res) => {
    try {
        const cards = await findAllCards();
        res.status(200).json({ cards: cards });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in getAllCards', error.message);
    }
}

const handleUpdateCardStatus = async (req, res) => {
    try {
        const { cardId, isActive } = req.body;
        const card = await findCardById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }
        const updatedCard = await updateCardStatus(cardId, isActive);
        res.status(200).json({ card: updatedCard });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleUpdateCardStatus', error.message);
    }
}

const handleUpdateExpiryDateCard = async (req, res) => {
    try {
        const { cardId, bonusTime } = req.body;
        const card = await findCardById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }
        const updatedCard = await updateExpiryDateCard(cardId, bonusTime);
        res.status(200).json({ card: updatedCard });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleUpdateExpiryDateCard', error.message);
    }
}

const handleGetInactiveCards = async (req, res) => {
    try {
        const cards = await getInactiveCards();
        res.status(200).json({
            cards: cards,
            count: cards.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleGetInactiveCards', error.message);
    }
}

const handleActivateCard = async (req, res) => {
    try {
        const { cardId } = req.body;
        if (!cardId) {
            return res.status(400).json({ message: 'Card ID is required' });
        }

        const card = await findCardById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        const activatedCard = await activateCard(cardId);
        res.status(200).json({
            message: 'Card activated successfully',
            card: activatedCard
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleActivateCard', error.message);
    }
}

const handleActivateMultipleCards = async (req, res) => {
    try {
        const { cardIds } = req.body;

        if (!cardIds || !Array.isArray(cardIds) || cardIds.length === 0) {
            return res.status(400).json({ message: 'cardIds is required and must be a non-empty array' });
        }

        // Validate all items in array are strings
        if (!cardIds.every(id => typeof id === 'string' && id.trim() !== '')) {
            return res.status(400).json({ message: 'All card IDs must be non-empty strings' });
        }

        const result = await activateMultipleCards(cardIds);

        res.status(200).json({
            message: `Successfully activated ${result.updatedCount} card(s)`,
            updatedCount: result.updatedCount,
            activatedCards: result.activatedCards
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleActivateMultipleCards', error.message);
    }
}

const handleResetGuestCard = async (req, res) => {
    try {
        const { cardId } = req.body;

        if (!cardId || typeof cardId !== 'string' || cardId.trim() === '') {
            return res.status(400).json({ message: 'Card ID is required and must be a non-empty string' });
        }

        const result = await resetGuestCard(cardId.trim());

        res.status(200).json(result);
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        if (error.message.includes('not a GUEST card')) {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
        console.log('error in handleResetGuestCard', error.message);
    }
}

// API yêu cầu mở thẻ cho phép người dùng gửi yêu cầu mở thẻ
const handleRequestCard = async (req, res) => {
    try {
        const userId = req.user.id; // Lấy user_id từ token đã được xác thực

        // Kiểm tra xem người dùng đã có thẻ USER chưa
        const card = await Card.findOne({ where: { userId: userId, cardType: 'USER' } });
        if (card) {
            // Người dùng đã có thẻ USER, không được yêu cầu mở thẻ nữa
            return res.status(400).json({ message: 'User already has a card' });
        }

        const newRequest = await createRegisterRequest(userId);

        res.status(201).json({
            message: 'Card registration request created successfully',
            request: newRequest
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleRequestCard', error.message);
    }
}

// API lấy danh sách các yêu cầu của người dùng (dành cho admin)
const handleGetAllRegisterRequests = async (req, res) => {
    try {
        const requests = await getAllRegisterRequests();

        res.status(200).json({
            requests: requests
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleGetAllRegisterRequests', error.message);
    }
}

// API xử lý mở thẻ cho người dùng (dành cho admin)
const handleProcessCardRequest = async (req, res) => {
    try {
        const { request_id } = req.body;

        if (!request_id) {
            return res.status(400).json({ message: 'request_id is required' });
        }

        // Lấy thông tin request
        const request = await getRegisterRequestById(request_id);

        // Cập nhật trạng thái thành PENDING
        const updatedRequest = await updateRegisterStatus(request_id, 'PENDING');

        // Gửi message lên MQTT server với topic card/register
        const mqttMessage = JSON.stringify({
            requestId: updatedRequest.request_id,
            userId: updatedRequest.user_id
        });

        mqttClient.publish('card/register', mqttMessage);
        console.log('Published card registration request to MQTT:', mqttMessage);

        res.status(200).json({
            message: 'Card registration request processed successfully',
            request: updatedRequest
        });
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
        console.log('error in handleProcessCardRequest', error.message);
    }
}

// API hủy yêu cầu mở thẻ cho người dùng
const handleCancelRegisterRequest = async (req, res) => {
    try {
        const { request_id } = req.body;
        const userId = req.user.id; // Lấy user_id từ token đã được xác thực

        if (!request_id) {
            return res.status(400).json({ message: 'request_id is required' });
        }

        const result = await cancelRegisterRequest(request_id, userId);

        res.status(200).json(result);
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        if (error.message.includes('permission')) {
            return res.status(403).json({ error: error.message });
        }
        if (error.message.includes('Cannot cancel')) {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
        console.log('error in handleCancelRegisterRequest', error.message);
    }
}

// API xóa thẻ (dành cho admin)
const handleDeleteCard = async (req, res) => {
    try {
        const { cardId } = req.params;

        if (!cardId) {
            return res.status(400).json({ message: 'cardId is required' });
        }

        const result = await deleteCard(cardId);

        res.status(200).json(result);
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
        console.log('error in handleDeleteCard', error.message);
    }
}

// API lấy thông tin card của người dùng hiện tại
const handleGetMyCard = async (req, res) => {
    try {
        const userId = req.user.id; // Lấy user_id từ token đã được xác thực

        const card = await findCardByUserId(userId);

        res.status(200).json({ card: card });
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
        console.log('error in handleGetMyCard', error.message);
    }
}

// API khóa/mở khóa thẻ cho người dùng
const handleToggleCardLock = async (req, res) => {
    try {
        const userId = req.user.id; // Lấy user_id từ token đã được xác thực
        const { isLocked } = req.body; // true = khóa, false = mở khóa

        if (typeof isLocked !== 'boolean') {
            return res.status(400).json({ message: 'isLocked must be a boolean value (true or false)' });
        }

        // Lấy thẻ của user
        const card = await findCardByUserId(userId);

        // Cập nhật isLocked (user tự khóa/mở khóa)
        const updatedCard = await toggleCardLock(card.cardId, isLocked);

        const message = isLocked
            ? 'Card locked successfully'
            : 'Card unlocked successfully';

        res.status(200).json({
            message: message,
            card: updatedCard
        });
    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
        console.log('error in handleToggleCardLock', error.message);
    }
}

// API chỉnh sửa thông tin thẻ (loại thẻ, ngày hết hạn)
const handleUpdateCardInfo = async (req, res) => {
    try {
        const { cardId, cardType, expiryDate } = req.body;

        if (!cardId) {
            return res.status(400).json({ message: 'Card ID is required' });
        }

        // Validate cardType logic
        if (cardType && cardType !== 'GUEST' && cardType !== 'USER') { // Basic enum validation
            return res.status(400).json({ message: 'Card type must be USER or GUEST' });
        }

        // Theo yêu cầu: "chỉnh sửa loại thẻ chỉ hỗ trợ chỉnh sửa từ thẻ user sang thẻ guest"
        // Logic kiểm tra transition cụ thể sẽ nằm ở service hoặc check tại đây để fail fast
        // Service updateCardInfo đã handle logic chuyển đổi này.

        const updatedCard = await updateCardInfo(cardId, { cardType, expiryDate });

        res.status(200).json({
            message: 'Card updated successfully',
            card: updatedCard
        });

    } catch (error) {
        if (error.message.includes('not found')) {
            return res.status(404).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
        console.log('error in handleUpdateCardInfo', error.message);
    }
}

export { handleGetAllCards, handleUpdateCardStatus, handleUpdateExpiryDateCard, handleGetInactiveCards, handleActivateCard, handleActivateMultipleCards, handleResetGuestCard, handleRequestCard, handleGetAllRegisterRequests, handleProcessCardRequest, handleCancelRegisterRequest, handleDeleteCard, handleGetMyCard, handleToggleCardLock, handleUpdateCardInfo };