import express from 'express';
import { handleGetAllCards, handleUpdateCardStatus, handleUpdateExpiryDateCard, handleGetInactiveCards, handleActivateCard, handleActivateMultipleCards, handleResetGuestCard, handleRequestCard, handleGetAllRegisterRequests, handleProcessCardRequest, handleCancelRegisterRequest, handleDeleteCard, handleGetMyCard, handleToggleCardLock, handleUpdateCardInfo } from '../controllers/rfidCardController.js'
import { protectRoute, isAdmin } from '../middleware/protectRoute.js';

const router = express.Router();

router.get('/my-card', protectRoute, handleGetMyCard); // Người dùng lấy thông tin card của mình
router.patch('/my-card/lock', protectRoute, handleToggleCardLock); // Người dùng khóa/mở khóa thẻ của mình
router.get('/', protectRoute, isAdmin, handleGetAllCards);
router.get('/inactive', protectRoute, isAdmin, handleGetInactiveCards);
router.patch('/status', protectRoute, isAdmin, handleUpdateCardStatus);
router.patch('/expiry', protectRoute, isAdmin, handleUpdateExpiryDateCard);
router.post('/activate', protectRoute, isAdmin, handleActivateCard);
router.post('/activate-multiple', protectRoute, isAdmin, handleActivateMultipleCards);
router.post('/reset-guest', protectRoute, isAdmin, handleResetGuestCard);
router.delete('/:cardId', protectRoute, isAdmin, handleDeleteCard); // Admin xóa thẻ
router.put('/info', protectRoute, isAdmin, handleUpdateCardInfo); // Admin chỉnh sửa thông tin thẻ

// Register card routes
router.post('/register/request', protectRoute, handleRequestCard); // Người dùng gửi yêu cầu mở thẻ
router.get('/register/requests', protectRoute, isAdmin, handleGetAllRegisterRequests); // Admin lấy danh sách yêu cầu
router.post('/register/process', protectRoute, isAdmin, handleProcessCardRequest); // Admin xử lý yêu cầu mở thẻ
router.post('/register/cancel', protectRoute, handleCancelRegisterRequest); // Người dùng hủy yêu cầu mở thẻ

export default router;