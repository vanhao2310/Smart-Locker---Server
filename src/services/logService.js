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
        console.error('Error creating log:', error);
        // throw new Error('Error creating log' + error.message);
    }
}

export { addLog };