import Notification from "../models/notificationModel.js";
import {getAllNotifications, createNotification, createMultipleNotifications, validateUsersExist, updateNotificationStatus, getNofificationByUserId, getNotificationById} from "../services/notificationService.js";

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
        const { title, content, type, userId, userIds, sendMethod } = req.body;
        
        // Validation: title
        if (!title || typeof title !== 'string' || title.trim() === '') {
            return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
        }
        
        // Validation: content
        if (!content || typeof content !== 'string' || content.trim() === '') {
            return res.status(400).json({ error: 'Content is required and must be a non-empty string' });
        }
        
        // Validation: type
        const validTypes = ['SYSTEM', 'WARNING-USER', 'INFO'];
        if (!type || !validTypes.includes(type)) {
            return res.status(400).json({ error: 'Type must be one of: SYSTEM, WARNING-USER, INFO' });
        }
        
        // Validation: sendMethod (optional)
        if (sendMethod && !['push', 'email'].includes(sendMethod)) {
            return res.status(400).json({ error: 'sendMethod must be either "push" or "email"' });
        }
        
        // Xử lý theo type
        if (type === 'SYSTEM') {
            // SYSTEM type: userId phải là null
            if (userId !== null && userId !== undefined) {
                return res.status(400).json({ error: 'userId must be null when type is SYSTEM' });
            }
            if (userIds && userIds.length > 0) {
                return res.status(400).json({ error: 'userIds must be empty when type is SYSTEM' });
            }
            
            // Tạo notification hệ thống
            const newNotification = await createNotification({
                title: title.trim(),
                content: content.trim(),
                userId: null,
                type: 'SYSTEM'
            });
            
            return res.status(200).json({
                message: 'System notification created successfully',
                notification: newNotification
            });
        } else {
            // WARNING-USER hoặc INFO: cần userId hoặc userIds
            if (userIds !== undefined && userIds !== null) {
                // Kiểm tra userIds là array
                if (!Array.isArray(userIds)) {
                    return res.status(400).json({ error: 'userIds must be an array' });
                }
                
                // Gửi cho nhiều users
                if (userIds.length === 0) {
                    return res.status(400).json({ error: 'At least one userId must be provided in userIds array' });
                }
                
                // Validate tất cả userIds là số
                if (!userIds.every(id => typeof id === 'number' && Number.isInteger(id) && id > 0)) {
                    return res.status(400).json({ error: 'All userIds must be positive integers' });
                }
                
                // Validate users tồn tại
                try {
                    await validateUsersExist(userIds);
                } catch (error) {
                    if (error.message.includes('not found')) {
                        return res.status(404).json({ error: error.message });
                    }
                    throw error;
                }
                
                // Tạo nhiều notifications
                const newNotifications = await createMultipleNotifications({
                    title: title.trim(),
                    content: content.trim(),
                    userIds: userIds,
                    type: type
                });
                
                return res.status(200).json({
                    message: `Successfully created ${newNotifications.length} notification(s)`,
                    notifications: newNotifications,
                    count: newNotifications.length
                });
            } else if (userId !== null && userId !== undefined) {
                // Gửi cho một user
                if (typeof userId !== 'number' || !Number.isInteger(userId)) {
                    return res.status(400).json({ error: 'userId must be an integer' });
                }
                
                // Validate user tồn tại
                const user = await findUserById(userId);
                if (!user) {
                    return res.status(404).json({ error: `User with id ${userId} not found` });
                }
                
                // Tạo một notification
                const newNotification = await createNotification({
                    title: title.trim(),
                    content: content.trim(),
                    userId: userId,
                    type: type
                });
                
                return res.status(200).json({
                    message: 'Notification created successfully',
                    notification: newNotification
                });
            } else {
                return res.status(400).json({ error: 'userId is required when type is WARNING-USER or INFO' });
            }
        }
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