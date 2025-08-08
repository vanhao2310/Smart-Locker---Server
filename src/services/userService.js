import User from "../models/userModel.js";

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

const createUser = async (userData) => {
    try {
        const { username, password, email, fullName} = userData;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await User.create({
            username: username,
            password: hashedPassword,
            fullName: fullName,
            email: email,
        });
        return newUser;
    } catch (error) {
        throw new Error("Error creating user");
    }
}

export {findUserById, findUserByUsername, createUser};