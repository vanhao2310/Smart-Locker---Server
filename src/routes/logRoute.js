import express from 'express';
import {handleAddLog, handleGetAllLogs, handleGetLogsByLockerId, handleGetLogsByUserId}  from '../controllers/logController.js';
import {protectRoute, isAdmin} from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/', protectRoute, handleAddLog);
router.get('/user/:userId', protectRoute, handleGetLogsByUserId);

//admin
router.get('/', protectRoute, isAdmin, handleGetAllLogs);
router.get('/locker/:lockerId', protectRoute, isAdmin, handleGetLogsByLockerId);



export default router;