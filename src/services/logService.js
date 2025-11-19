import Log from '../models/useLog.js';
import User from '../models/userModel.js';

const addLog = async (logData) => {
    try {
        const { userId, lockerId, action, method } = logData;
        const newLog = await Log.create({
            userId: userId,
            lockerId: lockerId,
            action: action,
            method: method || 'UNDEFINE',
        });
        return newLog;
    } catch (error) {
        console.error('Error creating log:', error.message);
        throw new Error('Error creating log' + error.message);
    }
}

const getAllLogs = async () => {
    try {
        const logs = await Log.findAll({
            include: [{
                model: User,
                as: 'user',
                required: false, // LEFT JOIN để lấy cả log không có user (nếu có)
                attributes: ['id', 'fullName', 'email']
            }]
        });
        // Map lại data để chỉ lấy các trường user cần thiết trực tiếp trong log object
        return logs.map(log => {
            const logData = log.toJSON();
            logData.userFullName = logData.user ? logData.user.fullName : null;
            logData.userEmail = logData.user ? logData.user.email : null;
            delete logData.user;
            return logData;
        });
    } catch (error) {
        throw new Error('Error fetching logs');
    }
}

const getLogsByUserId = async (userId) => {
    try {
        const logs = await Log.findAll({ where: { userId: userId } });  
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

export { addLog, getAllLogs, getLogsByUserId, getLogsByLockerId };