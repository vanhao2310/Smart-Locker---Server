import Guest from '../models/guestModel.js';
import crypto from 'crypto';

const createGuest = async (guestData) => {
    try {
        const { fullName } = guestData;
        const created_at = new Date();
        
        // Tạo hashData từ (fullName, created_at, secret_key)
        const secretKey = process.env.GUEST_SECRET_KEY || 'default_secret_key';
        const hashInput = `${fullName}_${created_at.toISOString()}_${secretKey}`;
        const hashData = crypto.createHash('sha256').update(hashInput).digest('hex');
        
        const newGuest = await Guest.create({
            fullName: fullName,
            cardId: null,
            hashData: hashData,
            status: 'PENDING',
        });
        
        return newGuest;
    } catch (error) {
        throw new Error('Error creating guest: ' + error.message);
    }
}

const findGuestById = async (guestId) => {
    try {
        const guest = await Guest.findByPk(guestId);
        if (!guest) {
            throw new Error('Guest not found');
        }
        return guest;
    } catch (error) {
        throw new Error('Error finding guest by ID');
    }
}

const findAllGuests = async () => {
    try {
        const guests = await Guest.findAll({
            order: [['created_at', 'DESC']]
        });
        return guests;
    } catch (error) {
        throw new Error('Error retrieving guests');
    }
}

const updateGuestCardId = async (guestId, cardId) => {
    try {
        const guest = await findGuestById(guestId);
        guest.cardId = cardId;
        guest.status = 'ACTIVE'; // Chuyển status sang ACTIVE khi có cardId
        await guest.save();
        return guest;
    } catch (error) {
        throw new Error('Error updating guest card ID');
    }
}

const findGuestByCardId = async (cardId) => {
    try {
        const guest = await Guest.findOne({ where: { cardId: cardId } });
        return guest;
    } catch (error) {
        throw new Error('Error finding guest by card ID');
    }
}

const deleteGuest = async (guestId) => {
    try {
        const guest = await findGuestById(guestId);
        await guest.destroy();
        return guest;
    } catch (error) {
        throw new Error('Error deleting guest');
    }
}

export { createGuest, findGuestById, findAllGuests, updateGuestCardId, findGuestByCardId, deleteGuest };

