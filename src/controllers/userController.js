import User from '../models/userModel.js';
import bcrypt from 'bcrypt';
import generateTokenAndSetCookie from '../utils/helpers/generateTokenAndSetCokie.js';
import { createUser, findUserById, findUserByUsername } from '../services/userService.js';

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

        generateTokenAndSetCookie(user.id, res);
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

export {loginUser, logoutUser}