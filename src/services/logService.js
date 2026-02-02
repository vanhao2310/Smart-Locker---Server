import { Op } from 'sequelize';
import Log from '../models/useLog.js';
import User from '../models/userModel.js';
import Guest from '../models/guestModel.js';

const addLog = async (logData) => {
    try {
        const { userId, userType, lockerId, action, method, status } = logData;
        const newLog = await Log.create({
            userId: userId || null,
            userType: userType || 'UNDEFINE',
            lockerId: lockerId,
            action: action,
            method: method || 'UNDEFINE',
            status: status || 'PENDING',
        });
        return newLog;
    } catch (error) {
        console.error('Error creating log:', error.message);
        throw new Error('Error creating log' + error.message);
    }
}

const findPendingLog = async (userId, userType, lockerId, action, method) => {
    try {
        const log = await Log.findOne({
            where: {
                userId: userId || null,
                userType: userType,
                lockerId: lockerId,
                action: action,
                method: method,
                status: 'PENDING'
            },
            order: [['created_at', 'DESC']] // Lấy log mới nhất
        });
        return log;
    } catch (error) {
        console.error('Error finding pending log:', error.message);
        throw new Error('Error finding pending log: ' + error.message);
    }
}

const updateLogStatus = async (logId, status) => {
    try {
        const log = await Log.findByPk(logId);
        if (!log) {
            throw new Error('Log not found');
        }
        log.status = status;
        await log.save();
        return log;
    } catch (error) {
        console.error('Error updating log status:', error.message);
        throw new Error('Error updating log status: ' + error.message);
    }
}

const getAllLogs = async () => {
    try {
        // Query 1: Logs with userType ADMIN or USER -> join with User table
        const userLogs = await Log.findAll({
            where: {
                userType: {
                    [Op.in]: ['ADMIN', 'USER']
                }
            },
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'fullName', 'email']
                }
            ]
        });

        // Query 2: Logs with userType GUEST -> join with Guest table
        const guestLogs = await Log.findAll({
            where: {
                userType: 'GUEST'
            },
            include: [
                {
                    model: Guest,
                    as: 'guest',
                    attributes: ['guest_id', 'fullName']
                }
            ]
        });

        // Combine results
        const allLogs = [...userLogs, ...guestLogs];

        // Sort by created_at DESC
        allLogs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        // Map data to return consistent format
        return allLogs.map(log => {
            const logData = log.toJSON();

            // Handle User/Admin info
            if (logData.user) {
                logData.userFullName = logData.user.fullName;
                logData.userEmail = logData.user.email;
            }
            // Handle Guest info
            else if (logData.guest) {
                logData.userFullName = logData.guest.fullName;
                logData.userEmail = null; // Guests don't have email
            }
            // Handle others or missing info
            else {
                logData.userFullName = null;
                logData.userEmail = null;
            }

            // Clean up nested objects
            delete logData.user;
            delete logData.guest;

            return logData;
        });
    } catch (error) {
        console.error('Error fetching logs:', error);
        throw new Error('Error fetching logs: ' + error.message);
    }
}

const getLogsByUserId = async (userId) => {
    try {
        const logs = await Log.findAll({
            where: { userId: userId, userType: 'USER' },
            order: [['created_at', 'DESC']]
        });
        return logs;
    } catch (error) {
        throw new Error('Error fetching logs by user ID');
    }
}

const getLogsByLockerId = async (lockerId) => {
    try {
        const logs = await Log.findAll({ where: { lockerId: lockerId } });
        return logs;
    } catch (error) {
        throw new Error('Error fetching logs by locker ID');
    }
}

export { addLog, getAllLogs, getLogsByUserId, getLogsByLockerId, findPendingLog, updateLogStatus };