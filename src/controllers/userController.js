import User from '../models/userModel.js';
import bcrypt from 'bcrypt';
import generateTokenAndSetCookie from '../utils/helpers/generateTokenAndSetCokie.js';
import { findAllUsers, changeUserPassword, changeUserBlockStatus, updateUser, createUser, findUserById, findUserByUsername, findUserByEmail } from '../services/userService.js';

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
            return res.status(404).json({ message: 'User not found' });
        }
        const { oldPassword, newPassword } = req.body;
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
        const userId = parseInt(req.params.userId);

        // Validate userId
        if (!userId || isNaN(userId) || userId <= 0) {
            return res.status(400).json({
                message: 'Validation error',
                error: 'Invalid user ID'
            });
        }

        // Kiểm tra user tồn tại
        const existingUser = await findUserById(userId);
        if (!existingUser) {
            return res.status(404).json({
                message: 'User not found',
                error: `User with ID ${userId} does not exist`
            });
        }

        const { fullName, email, role } = req.body;
        const updateData = {};
        const errors = [];

        // Validation: fullName (optional, chỉ validate nếu có)
        if (fullName !== undefined) {
            if (typeof fullName !== 'string' || fullName.trim() === '') {
                errors.push({
                    field: 'fullName',
                    message: 'Full name must be a non-empty string'
                });
            } else if (fullName.trim().length < 2) {
                errors.push({
                    field: 'fullName',
                    message: 'Full name must be at least 2 characters long'
                });
            } else if (fullName.trim().length > 100) {
                errors.push({
                    field: 'fullName',
                    message: 'Full name must not exceed 100 characters'
                });
            } else {
                updateData.fullName = fullName.trim();
            }
        }

        // Validation: email (optional, chỉ validate nếu có)
        if (email !== undefined) {
            if (typeof email !== 'string' || email.trim() === '') {
                errors.push({
                    field: 'email',
                    message: 'Email must be a non-empty string'
                });
            } else {
                // Validate email format
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email.trim())) {
                    errors.push({
                        field: 'email',
                        message: 'Email must be a valid email address'
                    });
                } else {
                    // Kiểm tra email đã tồn tại chưa (trừ chính user đang cập nhật)
                    const userWithEmail = await findUserByEmail(email.trim());
                    if (userWithEmail && userWithEmail.id !== userId) {
                        return res.status(400).json({
                            message: 'Email already exists',
                            error: 'A user with this email already exists'
                        });
                    }
                    updateData.email = email.trim();
                }
            }
        }

        // Validation: role (optional, chỉ validate nếu có)
        if (role !== undefined) {
            if (!['ADMIN', 'USER'].includes(role)) {
                errors.push({
                    field: 'role',
                    message: 'Role must be either ADMIN or USER'
                });
            } else {
                updateData.role = role;
            }
        }

        // Nếu có lỗi validation, trả về lỗi
        if (errors.length > 0) {
            return res.status(400).json({
                message: 'Validation error',
                errors: errors
            });
        }

        // Nếu không có trường nào để cập nhật
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                message: 'Validation error',
                error: 'No valid fields to update'
            });
        }

        // Cập nhật user
        const updatedUser = await updateUser(userId, updateData);

        res.status(200).json({
            message: 'User updated successfully',
            user: updatedUser
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error updating user',
            error: error.message
        });
        console.log('error in handleUpdateUser', error.message);
    }
}

const signupUser = async (req, res) => {
    try {
        const { fullName, username, email, password, confirmPassword } = req.body;

        if (password !== confirmPassword) {
            return res.status(400).json({ error: "Passwords do not match" });
        }

        const userByUsername = await findUserByUsername(username);
        if (userByUsername) {
            return res.status(400).json({ error: "Username already exists" });
        }

        const userByEmail = await findUserByEmail(email);
        if (userByEmail) {
            return res.status(400).json({ error: "Email already exists" });
        }

        const newUser = await createUser({
            fullName,
            username,
            email,
            password
        });

        if (newUser) {
            generateTokenAndSetCookie(newUser, res);
            res.status(201).json({
                id: newUser.id,
                fullName: newUser.fullName,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
                message: "User registered successfully"
            });
        } else {
            res.status(400).json({ error: "Invalid user data" });
        }

    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in signupUser', error.message);
    }
}

const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;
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

    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in loginUser", error.message);
    }
}

const loginAdmin = async (req, res) => {
    try {
        const { username, password } = req.body;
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
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in loginUser", error.message);
    }
}

const logoutUser = (req, res) => {
    try {
        console.log(req.cookies?.jwt);
        res.cookie("jwt", "", { maxage: 1 });
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in logoutUser", error.message);
    }
}

export {
    loginUser, logoutUser, signupUser, getAllUsers,
    handleChangeUserPassword, handleChangeUserBlockStatus, handleUpdateUser, loginAdmin
};