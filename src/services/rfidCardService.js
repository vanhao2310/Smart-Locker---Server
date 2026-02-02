import e from 'express';
import Card from '../models/rfidCardModel.js';
import User from '../models/userModel.js';
import Guest from '../models/guestModel.js';

const createCard = async (cardData) => {
    try {
        const { cardId, userId, cardType } = cardData;
        // Xác định cardType: nếu có userId thì USER, không có thì GUEST
        // Nếu cardType được truyền vào thì dùng giá trị đó, nếu không thì tự động xác định
        let _cardType = cardType;
        if (!_cardType) {
            _cardType = userId ? 'USER' : 'GUEST';
        }

        const newCard = await Card.create({
            cardId: cardId,
            userId: userId || null,
            cardType: _cardType,
            isueDate: new Date(),
            expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 4)),
            // 4 years
        });
        return newCard;
    } catch (error) {
        throw new Error('Error creating RFID card: ' + error.message);
    }
}

const findCardById = async (cardId) => {
    try {
        const card = await Card.findOne({ where: { cardId: cardId } });
        if (!card) {
            throw new Error('Card not found');
        }
        return card;
    } catch (error) {
        // Giữ lại message gốc nếu là "Card not found", nếu không thì throw error mới
        if (error.message === 'Card not found') {
            throw error;
        }
        throw new Error('Error finding RFID card by ID: ' + error.message);
    }
}

const findCardByUserId = async (userId) => {
    try {
        const card = await Card.findOne({ where: { userId: userId, cardType: 'USER' } });
        if (!card) {
            throw new Error('Card not found for this user');
        }
        return card;
    } catch (error) {
        throw new Error('Error finding RFID card by User ID' + error.message);
    }
}

const findAllCards = async () => {
    try {
        const cards = await Card.findAll({
            include: [
                {
                    model: User,
                    as: 'user',
                    required: false, // LEFT JOIN để lấy cả card không có user (GUEST cards)
                    attributes: ['id', 'fullName', 'email']
                },
                {
                    model: Guest,
                    as: 'guest',
                    required: false, // LEFT JOIN để lấy cả card không có guest (USER cards)
                    attributes: ['guest_id', 'fullName', 'isDelete']
                }
            ]
        });
        // Map lại data tùy theo cardType
        return cards.map(card => {
            const cardData = card.toJSON();

            // Nếu cardType là USER thì lấy từ bảng user
            if (cardData.cardType === 'USER' && cardData.user) {
                cardData.userFullName = cardData.user.fullName;
                cardData.userEmail = cardData.user.email;
            }
            // Nếu cardType là GUEST thì lấy từ bảng guest
            else if (cardData.cardType === 'GUEST' && cardData.guest && cardData.guest.isDelete === false) {
                cardData.userFullName = cardData.guest.fullName;
                cardData.userEmail = null; // Guest không có email
            }
            // Nếu không có cả user và guest
            else {
                cardData.userFullName = null;
                cardData.userEmail = null;
            }

            delete cardData.user;
            delete cardData.guest;
            return cardData;
        });
    } catch (error) {
        throw new Error('Error retrieving RFID cards');
    }
}

const updateCardStatus = async (cardId, isActive) => {    // isActive is boolean
    try {
        const card = await findCardById(cardId);
        card.status = isActive ? 'ACTIVE' : 'INACTIVE';
        await card.save();
        return card;
    } catch (error) {
        throw new Error('Error updating RFID card status');
    }
}

const updateExpiryDateCard = async (cardId, bonusTime) => { //bonustime in days 
    try {
        const card = await findCardById(cardId);
        const currentExpiryDate = new Date(card.expiryDate);
        currentExpiryDate.setDate(currentExpiryDate.getDate() + bonusTime);
        card.expiryDate = currentExpiryDate;
        await card.save();
        return card;
    } catch (error) {
        throw new Error('Error updating RFID card expiry date');
    }
}

const getInactiveCards = async () => {
    try {
        const cards = await Card.findAll({
            where: {
                status: 'INACTIVE'
            },
            include: [
                {
                    model: User,
                    as: 'user',
                    required: false,
                    attributes: ['id', 'fullName', 'email']
                },
                {
                    model: Guest,
                    as: 'guest',
                    required: false,
                    attributes: ['guest_id', 'fullName']
                }
            ]
        });
        // Map lại data tùy theo cardType
        return cards.map(card => {
            const cardData = card.toJSON();

            // Nếu cardType là USER thì lấy từ bảng user
            if (cardData.cardType === 'USER' && cardData.user) {
                cardData.userFullName = cardData.user.fullName;
                cardData.userEmail = cardData.user.email;
            }
            // Nếu cardType là GUEST thì lấy từ bảng guest
            else if (cardData.cardType === 'GUEST' && cardData.guest) {
                cardData.userFullName = cardData.guest.fullName;
                cardData.userEmail = null; // Guest không có email
            }
            // Nếu không có cả user và guest
            else {
                cardData.userFullName = null;
                cardData.userEmail = null;
            }

            delete cardData.user;
            delete cardData.guest;
            return cardData;
        });
    } catch (error) {
        throw new Error('Error retrieving inactive cards');
    }
}

const activateCard = async (cardId) => {
    try {
        const card = await findCardById(cardId);
        card.status = 'ACTIVE';
        await card.save();
        return card;
    } catch (error) {
        throw new Error('Error activating card');
    }
}

const activateMultipleCards = async (cardIds) => {
    try {
        if (!Array.isArray(cardIds) || cardIds.length === 0) {
            throw new Error('Card IDs array is required and must not be empty');
        }

        const result = await Card.update(
            { status: 'ACTIVE' },
            {
                where: {
                    cardId: cardIds,
                    status: 'INACTIVE'
                }
            }
        );

        // Lấy lại danh sách các thẻ đã được kích hoạt
        const activatedCards = await Card.findAll({
            where: {
                cardId: cardIds,
                status: 'ACTIVE'
            },
            include: [
                {
                    model: User,
                    as: 'user',
                    required: false,
                    attributes: ['id', 'fullName', 'email']
                },
                {
                    model: Guest,
                    as: 'guest',
                    required: false,
                    attributes: ['guest_id', 'fullName']
                }
            ]
        });

        // Map lại data tùy theo cardType
        const mappedCards = activatedCards.map(card => {
            const cardData = card.toJSON();

            // Nếu cardType là USER thì lấy từ bảng user
            if (cardData.cardType === 'USER' && cardData.user) {
                cardData.userFullName = cardData.user.fullName;
                cardData.userEmail = cardData.user.email;
            }
            // Nếu cardType là GUEST thì lấy từ bảng guest
            else if (cardData.cardType === 'GUEST' && cardData.guest) {
                cardData.userFullName = cardData.guest.fullName;
                cardData.userEmail = null; // Guest không có email
            }
            // Nếu không có cả user và guest
            else {
                cardData.userFullName = null;
                cardData.userEmail = null;
            }

            delete cardData.user;
            delete cardData.guest;
            return cardData;
        });

        return {
            updatedCount: result[0],
            activatedCards: mappedCards
        };
    } catch (error) {
        throw new Error('Error activating multiple cards: ' + error.message);
    }
}

const resetGuestCard = async (cardId) => {
    try {
        // Kiểm tra card tồn tại
        const card = await findCardById(cardId);

        // Kiểm tra card có phải là GUEST card không
        if (card.cardType !== 'GUEST') {
            throw new Error('Card is not a GUEST card');
        }

        // Tìm guest đang gắn với cardId này (chưa bị xóa)
        const guest = await Guest.findOne({
            where: {
                cardId: cardId,
                isDelete: false
            }
        });

        if (guest) {
            // Soft delete: đánh dấu isDelete = true và reset cardId
            guest.isDelete = true;
            guest.cardId = null;
            await guest.save();

            // Đồng thời cũng cần reset userId trong bảng Card về null vì thẻ GUEST thì userId là ID của guest
            // Khi reset guest nghĩa là thẻ này không còn thuộc về ai nữa, trở thành thẻ trắng
            card.userId = null;
            await card.save();

            return {
                message: 'Guest card reset successfully',
                deletedGuest: {
                    guest_id: guest.guest_id,
                    fullName: guest.fullName
                }
            };
        } else {
            // Thẻ đã trống, không có guest nào gắn với nó
            return {
                message: 'Guest card is already empty',
                deletedGuest: null
            };
        }
    } catch (error) {
        throw new Error('Error resetting guest card: ' + error.message);
    }
}

const assignCardToUser = async (cardId, userId) => {
    try {
        const card = await findCardById(cardId);

        // Nếu card là GUEST, soft delete guest đang gắn với card
        if (card.cardType === 'GUEST') {
            const guest = await Guest.findOne({
                where: {
                    cardId: cardId,
                    isDelete: false
                }
            });
            if (guest) {
                // Soft delete: đánh dấu isDelete = true và reset cardId
                guest.isDelete = true;
                guest.cardId = null;
                await guest.save();
            }
        }

        // Cập nhật card cho userId và đổi cardType thành USER
        card.userId = userId;
        card.cardType = 'USER';
        card.status = 'ACTIVE';
        await card.save();

        return card;
    } catch (error) {
        throw new Error('Error assigning card to user: ' + error.message);
    }
}

const assignCardToGuest = async (cardId, guestId) => {
    try {
        const card = await findCardById(cardId);

        // Cập nhật card cho guestId và đổi cardType thành GUEST
        card.userId = guestId;
        card.cardType = 'GUEST';
        card.status = 'ACTIVE';
        await card.save();
        return card;
    } catch (error) {
        throw new Error('Error assigning card to guest: ' + error.message);
    }
}

const deleteCard = async (cardId) => {
    try {
        const card = await findCardById(cardId);

        // Nếu card là GUEST type, xóa guest record trước
        if (card.cardType === 'GUEST') {
            const guest = await Guest.findOne({ where: { cardId: cardId } });
            if (guest) {
                await guest.destroy();
            }
        }

        // Xóa card
        await card.destroy();

        return {
            message: 'Card deleted successfully',
            cardId: cardId
        };
    } catch (error) {
        throw new Error('Error deleting card: ' + error.message);
    }
}

const toggleCardLock = async (cardId, isLocked) => {
    try {
        const card = await findCardById(cardId);
        card.isLocked = isLocked;
        await card.save();
        return card;
    } catch (error) {
        throw new Error('Error toggling card lock: ' + error.message);
    }
}

const updateCardInfo = async (cardId, { cardType, expiryDate }) => {
    try {
        const card = await findCardById(cardId);

        // Update Card Type
        if (cardType) {
            if (cardType === 'GUEST') {
                if (card.cardType === 'USER') {
                    // Chuyển từ USER sang GUEST: 
                    // Xóa liên kết với User (userId = null)
                    card.userId = null;
                    card.cardType = 'GUEST';
                }
                // Nếu đang là GUEST thì không cần làm gì
            } else if (cardType === 'USER') {
                // Không hỗ trợ chuyển từ GUEST sang USER qua API này (cần assignCardToUser)
                // Hoặc nếu đang là USER thì giữ nguyên
            }
        }

        // Update Expiry Date
        if (expiryDate) {
            // Kiểm tra format ngày hợp lệ
            const newExpiryDate = new Date(expiryDate);
            if (!isNaN(newExpiryDate.getTime())) {
                card.expiryDate = newExpiryDate;
            } else {
                throw new Error('Invalid expiry date format');
            }
        }

        await card.save();
        return card;
    } catch (error) {
        throw new Error('Error updating card info: ' + error.message);
    }
}

export {
    createCard, findCardById, findCardByUserId, findAllCards, updateCardStatus,
    updateExpiryDateCard, getInactiveCards, activateCard, activateMultipleCards,
    resetGuestCard, assignCardToUser, deleteCard, toggleCardLock, assignCardToGuest,
    updateCardInfo
};