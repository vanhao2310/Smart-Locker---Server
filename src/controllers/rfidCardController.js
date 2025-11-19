import Card from '../models/rfidCardModel.js'
import {createCard, findCardById, findCardByUserId, findAllCards, updateCardStatus, updateExpiryDateCard, getInactiveCards, activateCard, activateMultipleCards, resetGuestCard} from '../services/rfidCardService.js'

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

export { handleGetAllCards, handleUpdateCardStatus, handleUpdateExpiryDateCard, handleGetInactiveCards, handleActivateCard, handleActivateMultipleCards, handleResetGuestCard };