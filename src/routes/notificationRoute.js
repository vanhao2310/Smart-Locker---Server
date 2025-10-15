import express from 'express';
import { handleGetNotificationsByUserId, handleCreateNotification, handleUpdateNotificationStatus }  from '../controllers/notificationController.js';
import protectRoute from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/', protectRoute, handleCreateNotification);
router.get('/user/:userId', protectRoute, handleGetNotificationsByUserId);
router.put('/', protectRoute, handleUpdateNotificationStatus);


export default router;