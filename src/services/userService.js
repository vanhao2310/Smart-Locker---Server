import User from "../models/userModel.js";
import Card from "../models/rfidCardModel.js";

import bcrypt from "bcryptjs";


const findUserById = async (id) => {
    try {
        const user = await User.findByPk(id);
        return user;
    } catch (error) {
        throw new Error("Error finding user by ID");
    }
}

const findUserByUsername = async (username) => {
    try {
        const user = await User.findOne({ where: { username: username } });
        return user;
    } catch (error) {
        throw new Error("Error finding user by username");
    }
}

const findUserByEmail = async (email) => {
    try {
        const user = await User.findOne({ where: { email: email } });
        return user;
    } catch (error) {
        throw new Error("Error finding user by email");
    }
}

const createUser = async (userData) => {
    try {
        const { username, password, email, fullName, role } = userData;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await User.create({
            username: username,
            password: hashedPassword,
            fullName: fullName,
            email: email,
            role: role || "USER",
        });
        return newUser;
    } catch (error) {
        throw new Error("Error creating user");
    }
}

const findAllUsers = async () => {
    try {
        const users = await User.findAll({
            include: [{
                model: Card,
                as: 'card',
                required: false, // LEFT JOIN để lấy cả user không có card
                where: { cardType: 'USER' }, // Chỉ lấy thẻ USER
                attributes: ['cardId']
            }]
        });
        // Map lại data để chỉ lấy cardId trực tiếp trong user object
        return users.map(user => {
            const userData = user.toJSON();
            userData.cardId = userData.card ? userData.card.cardId : null;
            delete userData.card;
            return userData;
        });
    } catch (error) {
        throw new Error("Error retrieving users");
    }
}


const changeUserPassword = async (userId, newPassword) => {
    try {
        const user = await findUserById(userId);
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        user.password = hashedPassword;
        await user.save();
        return user;
    } catch (error) {
        throw new Error("Error changing user password");
    }
};


const changeUserBlockStatus = async (userId, isBlock) => {
    try {
        const user = await findUserById(userId);
        user.isBlock = isBlock;
        await user.save();
        return user;
    } catch (error) {
        throw new Error("Error changing user block status");
    }
};

const updateUser = async (userId, updateData) => {
    try {
        const user = await findUserById(userId);
        if (!user) {
            throw new Error("User not found");
        }

        // Chỉ cho phép cập nhật các trường: fullName, email, role
        // KHÔNG cho phép cập nhật: username, password, cardId, isBlock
        const allowedFields = ['fullName', 'email', 'role'];
        const filteredData = {};

        Object.keys(updateData).forEach((key) => {
            if (allowedFields.includes(key)) {
                filteredData[key] = updateData[key];
            }
        });

        // Cập nhật các trường được phép
        Object.keys(filteredData).forEach((key) => {
            user[key] = filteredData[key];
        });

        await user.save();

        // Lấy lại user với cardId (nếu có)
        const updatedUser = await User.findByPk(userId, {
            include: [{
                model: Card,
                as: 'card',
                required: false,
                attributes: ['cardId']
            }]
        });

        // Flatten cardId vào user object
        const userData = updatedUser.toJSON();
        userData.cardId = userData.card ? userData.card.cardId : null;
        delete userData.card;
        delete userData.password; // Không trả về password

        return userData;
    } catch (error) {
        throw new Error("Error updating user data: " + error.message);
    }
};

export {
    findUserById, findUserByUsername, findUserByEmail, createUser, findAllUsers,
    changeUserPassword, changeUserBlockStatus, updateUser
};