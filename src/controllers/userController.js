import User from '../models/userModel.js';
import bcrypt from 'bcrypt';
import generateTokenAndSetCookie from '../utils/helpers/generateTokenAndSetCokie.js';
import { findAllUsers, changeUserPassword, changeUserBlockStatus, updateUser, createUser, findUserById, findUserByUsername } from '../services/userService.js';

const getAllUsers = async (req, res) => {
    try {
        const users = await findAllUsers();
        res.status(200).json({ users: users });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in getAllUsers', error.message);
    }
}

const handleChangeUserPassword = async (req, res) => {
    try {
        const userId = req.params.userId;
        const user = await findUserById(userId);
        if (!user) {
            return  res.status(404).json({ message: 'User not found' });
        }
        const {oldPassword, newPassword} = req.body;
        const isCorrectPassword = await bcrypt.compare(oldPassword, user.password);
        if (!isCorrectPassword) {
            return res.status(400).json({ message: 'Old password is incorrect' });
        }
        const updatedUser = await changeUserPassword(userId, newPassword);
        res.status(200).json({ user: updatedUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleChangeUserPassword', error.message);
    }
}

const handleChangeUserBlockStatus = async (req, res) => {
    try {
        const userId = req.params.userId;
        const { isBlock } = req.body;
        const user = await findUserById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const updatedUser = await changeUserBlockStatus(userId, isBlock);
        res.status(200).json({ user: updatedUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleChangeUserBlockStatus', error.message);
    }
}

const handleUpdateUser = async (req, res) => {
    try {
        const userId = req.params.userId;
        const updateData = req.body;
        const user = await findUserById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const updatedUser = await updateUser(userId, updateData);
        res.status(200).json({ user: updatedUser });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleUpdateUser', error.message);
    }
}

const signupUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        //call api on service package
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in signupUser', error.message);
    }
}

const loginUser = async(req, res) => {
    try {
        const {username, password} = req.body;
        const user = await findUserByUsername(username);
        console.log("user in loginUser", user);
        //check if user exists
        if (!user) {
            return res.status(400).json({ error: "Invalid username" });
        }
        //check if password is correct
        const iscCorrectPassword = await bcrypt.compare(password, user.password);
        if (!iscCorrectPassword) {
            return res.status(400).json({ error: "wrong password" });
        }

        generateTokenAndSetCookie(user, res);
        res.status(200).json({
            id: user.id,
            email: user.email,
            username: user.username,
            fullName: user.fullName,
            isBlock: user.isBlock,
            message: "Login successful"
        });

    } catch(error) {
        res.status(500).json({ error: error.message });
        console.log("error in loginUser", error.message);
    }
}

const loginAdmin = async(req, res) => {
    try {
        const {username, password} = req.body;
        const user = await findUserByUsername(username);
        console.log("admin in loginAdmin", user);
        //check if user exists
        if (!user) {
            return res.status(400).json({ error: "Invalid username" });
        }
        //check if password is correct
        const iscCorrectPassword = await bcrypt.compare(password, user.password);
        if (!iscCorrectPassword) {
            return res.status(400).json({ error: "wrong password" });
        }

        if (user.role !== "ADMIN") {
            return res.status(403).json({ error: "Forbidden: Admins only" });
        }
        generateTokenAndSetCookie(user, res);
        res.status(200).json({
            id: user.id,        
            email: user.email,
            username: user.username,
            fullName: user.fullName,
            isBlock: user.isBlock,
            message: "Login successful"
        }); 
    } catch(error) {
        res.status(500).json({ error: error.message });
        console.log("error in loginUser", error.message);
    }
}

const logoutUser = (req, res) => {
    try {
        console.log(req.cookies?.jwt);
        res.cookie("jwt", "", {maxage: 1});
        res.status(200).json({ message: "Logged out successfully" });
    } catch(error) {
        res.status(500).json({ error: error.message });
        console.log("error in logoutUser", error.message);
    }
}

export {loginUser, logoutUser, signupUser, getAllUsers, 
        handleChangeUserPassword, handleChangeUserBlockStatus, handleUpdateUser, loginAdmin};