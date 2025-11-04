import Notification from "../models/notificationModel.js";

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
            userId: userId,
            type: type || "INFO",
        });
        return newNotification;
    } catch (error) {
        throw new Error('Error creating notification');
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



export { getAllNotifications, createNotification, updateNotificationStatus, getNofificationByUserId, getNotificationById };