import express from 'express';
import { handleGetAllCards, handleUpdateCardStatus, handleUpdateExpiryDateCard } from '../controllers/rfidCardController.js'
import { protectRoute, isAdmin } from '../middleware/protectRoute.js';

const router = express.Router();

router.get('/', protectRoute, isAdmin, handleGetAllCards);
router.patch('/status', protectRoute, isAdmin, handleUpdateCardStatus);
router.patch('/expiry', protectRoute, isAdmin, handleUpdateExpiryDateCard);

export default router;