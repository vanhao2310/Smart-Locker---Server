import express from 'express';
import { handleCreateGuest, handleGetAllGuests, handleGetGuestById } from '../controllers/guestController.js';
import { protectRoute, isAdmin } from '../middleware/protectRoute.js';

const router = express.Router();

//for admin
router.post('/', protectRoute, isAdmin, handleCreateGuest);
router.get('/', protectRoute, isAdmin, handleGetAllGuests);
router.get('/:guestId', protectRoute, isAdmin, handleGetGuestById);

export default router;

