import Notification from "../models/notificationModel.js";
import {getAllNotifications, createNotification, updateNotificationStatus, getNofificationByUserId, getNotificationById} from "../services/notificationService.js";

import { findUserById } from "../services/userService.js";

const handleGetNotificationsByUserId = async (req, res) => {
    const userId = req.params.userId;
    try {
        const user = await findUserById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const notifications = await getNofificationByUserId(userId);
        res.status(200).json({notifications: notifications});
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in handleGetNotificationsByUserId", error.message);
    }
}

const handleCreateNotification = async (req, res) => {
    try {
        const { title, content, userId } = req.body;
        if (!title || !content || !userId) {
            return res.status(400).json({ message: 'title, content and userId are required' });
        }
        const newNotification = await createNotification({ title, content, userId });
        res.status(201).json({ notification: newNotification });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in handleCreateNotification", error.message);
    }
}

const handleUpdateNotificationStatus = async (req, res) => {
    const notificationId = req.body.notificationId
    const updateIsRead = req.body.isRead;
    try {
        const notification = await getNotificationById(notificationId);
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }
        const updatedNotification = await updateNotificationStatus(notificationId, updateIsRead);
        res.status(200).json(updatedNotification);
        
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in handleUpdateNotificationStatus", error.message);
    }
}

const handleGetAllNotifications = async (req, res) => {
    try {
        const notifications = await getAllNotifications();
        res.status(200).json({notifications: notifications});
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in getAllNotifications", error.message);
    }   
}


export { handleGetNotificationsByUserId, handleCreateNotification, handleUpdateNotificationStatus, handleGetAllNotifications };