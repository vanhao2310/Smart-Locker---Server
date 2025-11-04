import express from 'express';
import { loginUser, logoutUser, signupUser, getAllUsers, handleChangeUserBlockStatus, loginAdmin } from '../controllers/userController.js';
import {protectRoute, isAdmin} from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/login', loginUser);
router.post('/logout', protectRoute, logoutUser);
router.post('/signup', signupUser);
router.get('/', protectRoute, isAdmin, getAllUsers);
router.patch('/block/:userId', protectRoute, isAdmin, handleChangeUserBlockStatus);
router.post('/admin-login', loginAdmin);


export default router;