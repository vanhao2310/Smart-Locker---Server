import express from 'express';
import { handleBorrowRequest, handleOpenRequest, handleReturnRequest, handleGetAllLockers, handleResetRequest } from '../controllers/lockerController.js';
import { protectRoute, isAdmin } from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/borrow', protectRoute, handleBorrowRequest);
router.post('/open', protectRoute, handleOpenRequest);
router.post('/return', protectRoute, handleReturnRequest);
router.get('/', protectRoute, handleGetAllLockers);

//for admin
router.post('/reset', protectRoute, isAdmin, handleResetRequest);


export default router;