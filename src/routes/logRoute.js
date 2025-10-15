import express from 'express';
import {handleAddLog, handleGetAllLogs, handleGetLogsByLockerId, handleGetLogsByUserId}  from '../controllers/logController.js';
import protectRoute from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/', protectRoute, handleAddLog);
router.get('/', protectRoute, handleGetAllLogs);
router.get('/user/:userId', protectRoute, handleGetLogsByUserId);
router.get('/locker/:lockerId', protectRoute, handleGetLogsByLockerId);



export default router;