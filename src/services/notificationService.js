import Notification from "../models/notificationModel.js";
import sequelize from "../config/db.js";
import { findUserById } from "./userService.js";

const getAllNotifications = async () => {
    try {
        const notifications = await Notification.findAll();
        return notifications;
    } catch (error) {
        throw new Error('Error fetching notifications');
    }
}

const createNotification = async (notificationData) => {
    try {
        const { title, content, userId, type } = notificationData;
        const newNotification = await Notification.create({
            title: title,
            content: content,
            userId: userId || null,
            type: type || "INFO",
        });
        return newNotification;
    } catch (error) {
        throw new Error('Error creating notification: ' + error.message);
    }
}

const createMultipleNotifications = async (notificationData) => {
    const transaction = await sequelize.transaction();
    try {
        const { title, content, userIds, type } = notificationData;
        
        // Tạo mảng notifications để bulk create
        const notificationsData = userIds.map(userId => ({
            title: title,
            content: content,
            userId: userId,
            type: type || "INFO",
            isRead: false
        }));
        
        const newNotifications = await Notification.bulkCreate(notificationsData, { transaction });
        await transaction.commit();
        return newNotifications;
    } catch (error) {
        await transaction.rollback();
        throw new Error('Error creating multiple notifications: ' + error.message);
    }
}

const validateUsersExist = async (userIds) => {
    try {
        const users = await Promise.all(
            userIds.map(userId => findUserById(userId))
        );
        
        const notFoundUsers = [];
        users.forEach((user, index) => {
            if (!user) {
                notFoundUsers.push(userIds[index]);
            }
        });
        
        if (notFoundUsers.length > 0) {
            throw new Error(`User(s) with id(s) ${notFoundUsers.join(', ')} not found`);
        }
        
        return true;
    } catch (error) {
        throw new Error('Error validating users: ' + error.message);
    }
}

const updateNotificationStatus = async (notificationId, isRead) => {
    try {
        const notification = await Notification.findByPk(notificationId);
        if (!notification) {
            throw new Error('Notification not found');
        }
        notification.isRead = isRead;
        await notification.save();
        return notification;
    } catch (error) {
        throw new Error('Error updating notification status');
    }
}

const getNofificationByUserId = async (userId) => {
    try {
        const notifications = await Notification.findAll({ where: { userId: userId } });
        return notifications;
    } catch (error) {
        throw new Error('Error fetching notifications by user ID');
    }
}

const getNotificationById = async (notificationId) => {
    try {
        const notification = await Notification.findByPk(notificationId);
        return notification;
    } catch (error) {
        throw new Error('Error fetching notification by ID');
    }   
}

const crateListNotification = async (notificationsData) => {
    try {
        const newNotifications = await Notification.bulkCreate(notificationsData);
        return newNotifications;
    } catch (error) {
        throw new Error('Error creating notifications');
    }   
}



export { getAllNotifications, createNotification, createMultipleNotifications, validateUsersExist, updateNotificationStatus, getNofificationByUserId, getNotificationById };