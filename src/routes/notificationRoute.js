import express from 'express';
import { handleGetNotificationsByUserId, handleCreateNotification, handleUpdateNotificationStatus, handleGetAllNotifications }  from '../controllers/notificationController.js';
import {protectRoute, isAdmin} from '../middleware/protectRoute.js';

const router = express.Router();


router.get('/user/:userId', protectRoute, handleGetNotificationsByUserId);
router.put('/', protectRoute, handleUpdateNotificationStatus);

router.post('/', protectRoute, isAdmin, handleCreateNotification);
router.get('/', protectRoute, isAdmin, handleGetAllNotifications);

export default router;