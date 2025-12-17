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
        const logs = await Log.findAll({
            include: [
                {
                    model: User,
                    as: 'user',
                    required: false, // LEFT JOIN để lấy cả log không có user
                    attributes: ['id', 'fullName', 'email']
                }
            ],
            order: [['created_at', 'DESC']]
        });
        
        // Lấy tất cả guest_id từ logs có userType = GUEST
        const guestIds = logs
            .filter(log => log.userType === 'GUEST' && log.userId)
            .map(log => log.userId);
        
        // Tìm tất cả guests một lần (bao gồm cả đã bị xóa để phục vụ log của admin)
        let guestsMap = {};
        if (guestIds.length > 0) {
            const guests = await Guest.findAll({
                where: { guest_id: guestIds },
                attributes: ['guest_id', 'fullName', 'isDelete']
            });
            guestsMap = guests.reduce((acc, guest) => {
                acc[guest.guest_id] = guest;
                return acc;
            }, {});
        }
        
        // Map lại data để chỉ lấy các trường user/guest cần thiết trực tiếp trong log object
        return logs.map(log => {
            const logData = log.toJSON();
            
            // Nếu là USER, lấy thông tin từ User
            if (logData.userType === 'USER' && logData.user) {
                logData.userFullName = logData.user.fullName;
                logData.userEmail = logData.user.email;
            } 
            // Nếu là GUEST, lấy thông tin từ Guest
            else if (logData.userType === 'GUEST' && logData.userId) {
                const guest = guestsMap[logData.userId];
                if (guest) {
                    logData.userFullName = guest.fullName;
                    logData.userEmail = null; // Guest không có email
                } else {
                    logData.userFullName = null;
                    logData.userEmail = null;
                }
            }
            else {
                logData.userFullName = null;
                logData.userEmail = null;
            }
            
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

export { addLog, getAllLogs, getLogsByUserId, getLogsByLockerId, findPendingLog, updateLogStatus };