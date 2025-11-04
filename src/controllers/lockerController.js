import {findLockerById, getAllLockers, updateLockerBorrow, updateLockerReturn} from '../services/lockerService.js';
import { findCardByUserId } from '../services/rfidCardService.js';
import { findUserById } from '../services/userService.js';
import { sendCmdControl } from '../services/mqttService.js';

//handle borrow request
const handleBorrowRequest = async (req, res) => {
    const { lockerId } = req.body;
    if (!lockerId) {
        return res.status(400).json({ message: 'Locker ID are required' });
    }
    try {
        //check locker
        const locker = await findLockerById(lockerId);
        if (!locker) {
            return res.status(404).json({ message: 'Locker not found' });
        }
        if (locker.connection_status !== 'CONNECTED') {
            return res.status(400).json({ message: 'Locker is not connected' });
        }
        if (locker.status !== 'FREE') {
            return res.status(400).json({ message: 'Locker is not available' });
        }

        //check user
        const user = await findUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        // console.log("user in borrow request", user);
        if (user.isBlock) {
            return res.status(403).json({ message: 'User is blocked' });
        }
        
        //check card
        const card = await findCardByUserId(user.id);
        const currentDate = new Date();
        if (currentDate > card.expiryDate) {
            return res.status(400).json({ message: 'Card is expired' });
        }
        if (card.status !== 'ACTIVE') {
            return res.status(400).json({ message: 'Card is not active' });
        }

        //chi duoc muon 1 tu
        const lockersInUse = await getAllLockers();
        const userLockersInUse = lockersInUse.filter(l => l.user_use === user.id && l.status === 'IN_USE');
        if (userLockersInUse.length > 0) {
            return res.status(400).json({ message: 'User is already using a locker' });
        }

        sendCmdControl(lockerId, JSON.stringify({ cardId: card.cardId, cmd: "borrow" }));
        await updateLockerBorrow(lockerId, user.id);

        return res.status(200).json({ message: 'Locker borrowed successfully' });
    } catch (error) {
        console.error('Error handling borrow request:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

//handle return request 
const handleReturnRequest = async (req, res) => {
    const { lockerId } = req.body;
    if (!lockerId) {
        return res.status(400).json({ message: 'Locker ID is required' });
    }
    try {
        //check locker
        const locker = await findLockerById(lockerId);
        if (!locker) {
            return res.status(404).json({ message: 'Locker not found' });
        }
        if (locker.connection_status !== 'CONNECTED') {
            return res.status(400).json({ message: 'Locker is not connected' });
        }
        if (locker.status !== 'IN_USE') {
            return res.status(400).json({ message: 'Locker is not in use' });
        }

        //check user
        const user = await findUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        //check user use locker
        if (locker.user_use !== user.id) {
            return res.status(403).json({ message: 'User is not authorized to return this locker' });
        }

        const card = await findCardByUserId(user.id);

        sendCmdControl(lockerId, JSON.stringify({ cardId: card.cardId, cmd: "return" }));
        await updateLockerReturn(lockerId);

        return res.status(200).json({ message: 'Locker returned successfully' });
    } catch (error) {
        console.error('Error handling return request:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

//handle open request
const handleOpenRequest = async (req, res) => {
    const { lockerId } = req.body;
    if (!lockerId) {
        return res.status(400).json({ message: 'Locker ID is required' });
    }
    try {
        //check locker
        const locker = await findLockerById(lockerId);
        if (!locker) {
            return res.status(404).json({ message: 'Locker not found' });
        }
        if (locker.connection_status !== 'CONNECTED') {
            return res.status(400).json({ message: 'Locker is not connected' });
        }
        if (locker.status !== 'IN_USE') {
            return res.status(400).json({ message: 'Locker is not in use' });
        }

        //check user
        const user = await findUserById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        //check user use locker
        if (locker.user_use !== user.id) {
            return res.status(403).json({ message: 'User is not authorized to open this locker' });
        }
        const card = await findCardByUserId(user.id);
        sendCmdControl(lockerId, JSON.stringify({ cardId: card.cardId, cmd: "open" }));

        return res.status(200).json({ message: 'Locker opened successfully' });
    } catch (error) {
        console.error('Error handling open request:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

//handle reset request
const handleResetRequest = async (req, res) => {
    const { lockerId } = req.body;
    if (!lockerId) {
        return res.status(400).json({ message: 'Locker ID is required' });
    }
    try {
        //check locker
        const locker = await findLockerById(lockerId);
        if (!locker) {
            return res.status(404).json({ message: 'Locker not found' });
        }
        if (locker.connection_status !== 'CONNECTED') {
            return res.status(400).json({ message: 'Locker is not connected' });
        }
        if (locker.status !== 'IN_USE') {
            return res.status(400).json({ message: 'Locker is not in use' });
        }

        //send reset command
        sendCmdControl(lockerId, JSON.stringify({ cardId: "admin", cmd: "reset" }));
        await updateLockerReturn(lockerId);

        return res.status(200).json({ message: 'Locker reset successfully' });
    } catch (error) {
        console.error('Error handling reset request:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const handleGetAllLockers = async (req, res) => {
    try {
        const lockers = await getAllLockers();
        return res.status(200).json({lockers: lockers});
    } catch (error) {
        console.error('Error fetching lockers:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

export { handleBorrowRequest, handleReturnRequest, handleOpenRequest, handleGetAllLockers, handleResetRequest };