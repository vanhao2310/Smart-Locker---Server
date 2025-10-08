import express from 'express';
import { handleBorrowRequest, handleOpenRequest, handleReturnRequest, handleGetAllLockers } from '../controllers/lockerController.js';
import protectRoute from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/borrow', protectRoute, handleBorrowRequest);
router.post('/open', protectRoute, handleOpenRequest);
router.post('/return', protectRoute, handleReturnRequest);
router.get('/', protectRoute, handleGetAllLockers);

export default router;