import Log from '../models/useLog.js';

const addLog = async (logData) => {
    try {
        const { userId, lockerId, action } = logData;
        const newLog = await Log.create({
            userId: userId,
            lockerId: lockerId,
            action: action,
        });
        return newLog;
    } catch (error) {
        console.error('Error creating log:', error.message);
        throw new Error('Error creating log' + error.message);
    }
}

const getAllLogs = async () => {
    try {
        const logs = await Log.findAll();   
        return logs;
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