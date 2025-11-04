import Card from '../models/rfidCardModel.js'
import {createCard, findCardById, findCardByUserId, findAllCards, updateCardStatus, updateExpiryDateCard} from '../services/rfidCardService.js'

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

export { handleGetAllCards, handleUpdateCardStatus, handleUpdateExpiryDateCard };