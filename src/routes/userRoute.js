import express from 'express';
import { loginUser, logoutUser } from '../controllers/userController.js';
import protectRoute from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/login', loginUser);
router.post('/logout', protectRoute, logoutUser);

export default router;