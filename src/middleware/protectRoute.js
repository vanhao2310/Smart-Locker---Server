import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import { findUserById } from "../services/userService.js";

const protectRoute = async (req, res, next) => {
    try {
        const token = req.cookies.jwt;
        if (!token) {
            return res.status(401).json({ error: "UnAuthorized" });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
        // console.log("decoded", decoded);
        // console.log("decoded.id", decoded.userID);
        const user = await findUserById(decoded.userID);
        if (!user) {
            return res.status(401).json({ error: "Unauthorized protect route" });
        }
        // user.password = undefined; // Remove password from user object
        console.log("user in protectRoute", user);
        req.user = user;
        next();
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in signupUser", error.message);
    }
}

const isAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    if (req.user.role !== "ADMIN") {
        return res.status(403).json({ error: "Forbidden: Admins only" });
    }
    next();
}
    

export {protectRoute, isAdmin};