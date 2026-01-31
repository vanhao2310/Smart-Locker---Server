import express from 'express';
import { handleBorrowRequest, handleOpenRequest, handleReturnRequest, handleGetAllLockers, handleGetAllLockersForAdmin, handleResetRequest, handleUpdateLockerActiveStatus, handleUpdateLockerLockStatus, handleUpdateLockerLocation, handleGetInactiveLockers, handleActivateMultipleLockers, handleDeleteLocker } from '../controllers/lockerController.js';
import { protectRoute, isAdmin } from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/borrow', protectRoute, handleBorrowRequest);
router.post('/open', protectRoute, handleOpenRequest);
router.post('/return', protectRoute, handleReturnRequest);
router.get('/', protectRoute, handleGetAllLockers);

//for admin
router.get('/admin', protectRoute, isAdmin, handleGetAllLockersForAdmin);
router.get('/inactive', protectRoute, isAdmin, handleGetInactiveLockers);
router.post('/reset', protectRoute, isAdmin, handleResetRequest);
router.post('/activate-multiple', protectRoute, isAdmin, handleActivateMultipleLockers);
router.patch('/:lockerId/active', protectRoute, isAdmin, handleUpdateLockerActiveStatus);
router.patch('/:lockerId/lock', protectRoute, isAdmin, handleUpdateLockerLockStatus);
router.patch('/:lockerId/location', protectRoute, isAdmin, handleUpdateLockerLocation);

router.delete('/:lockerId', protectRoute, isAdmin, handleDeleteLocker);

export default router;