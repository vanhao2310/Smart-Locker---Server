import e from 'express';
import Card from '../models/rfidCardModel.js';

const createCard = async (cardData) => {
    try {
        const { cardId, userId } = cardData;
        const newCard = await Card.create({
            cardId: cardId,
            userId: userId,
            isueDate: new Date(),
            expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 4)),
             // 4 year from now
        });
        return newCard;
    } catch (error) {
        throw new Error('Error creating RFID card');
    }
}

const findCardById = async (cardId) => {
    try {
        const card = await Card.findByPk(cardId);
        if (!card) {
            throw new Error('Card not found');
        }
        return card;
    } catch (error) {
        throw new Error('Error finding RFID card by ID');
    }
} 

const findCardByUserId = async (userId) => {
    try {
        const card = await Card.findOne({ where: { userId: userId } });
        if (!card) {
            throw new Error('Card not found for this user');
        }
        return card;
    } catch (error) {
        throw new Error('Error finding RFID card by User ID' + error.message);
    }
}

export { createCard, findCardById, findCardByUserId };