import express from 'express';
import { handleBorrowRequest, handleOpenRequest, handleReturnRequest } from '../controllers/lockerController.js';
import protectRoute from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/borrow', protectRoute, handleBorrowRequest);
router.post('/open', protectRoute, handleOpenRequest);
router.post('/return', protectRoute, handleReturnRequest);

export default router;