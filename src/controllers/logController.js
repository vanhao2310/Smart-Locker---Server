import UseLog from "../models/useLog.js";
import { addLog,  getAllLogs, getLogsByUserId, getLogsByLockerId} from "../services/logService.js";
import { findUserById } from "../services/userService.js";
import { findLockerById } from "../services/lockerService.js";

const handleAddLog = async (req, res) => {
    try {
        const { userId, userType, lockerId, action, method, status } = req.body;
        if (!lockerId || !action) {
            return res.status(400).json({ message: 'lockerId and action are required' });
        }
        const newLog = await addLog({ 
            userId: userId || null, 
            userType: userType || 'UNDEFINE',
            lockerId, 
            action,
            method: method || 'UNDEFINE',
            status: status || 'PENDING'
        });
        res.status(201).json({ log: newLog });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in handleAddLog", error.message);
    }
}

const handleGetAllLogs = async (req, res) => {
    try {
        const logs = await getAllLogs();
        res.status(200).json({logs: logs});
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in handleGetAllLogs", error.message);
    }   
}

const handleGetLogsByUserId = async (req, res) => {
    const userId = req.params.userId; 
    try {
        const user = await findUserById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const logs = await getLogsByUserId(userId);
        res.status(200).json({logs: logs});
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in handleGetLogsByUserId", error.message);
    }
}

const handleGetLogsByLockerId = async (req, res) => {
    const lockerId = req.params.lockerId;
    try {
        const locker = await findLockerById(lockerId);
        if (!locker) {
            return res.status(404).json({ message: 'Locker not found' });
        }
        const logs = await getLogsByLockerId(lockerId);
        res.status(200).json({logs: logs});
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log("error in handleGetLogsByLockerId", error.message);
    }
}

export { handleAddLog, handleGetAllLogs, handleGetLogsByUserId, handleGetLogsByLockerId };