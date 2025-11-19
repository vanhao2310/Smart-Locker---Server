import express from 'express';
import { handleGetAllCards, handleUpdateCardStatus, handleUpdateExpiryDateCard, handleGetInactiveCards, handleActivateCard, handleActivateMultipleCards, handleResetGuestCard } from '../controllers/rfidCardController.js'
import { protectRoute, isAdmin } from '../middleware/protectRoute.js';

const router = express.Router();

router.get('/', protectRoute, isAdmin, handleGetAllCards);
router.get('/inactive', protectRoute, isAdmin, handleGetInactiveCards);
router.patch('/status', protectRoute, isAdmin, handleUpdateCardStatus);
router.patch('/expiry', protectRoute, isAdmin, handleUpdateExpiryDateCard);
router.post('/activate', protectRoute, isAdmin, handleActivateCard);
router.post('/activate-multiple', protectRoute, isAdmin, handleActivateMultipleCards);
router.post('/reset-guest', protectRoute, isAdmin, handleResetGuestCard);

export default router;