import { findLockerById, getAllLockers, getAllLockersForAdmin, updateLockerBorrow, updateLockerReturn, updateLockerActiveStatus, updateLockerLockStatus, updateLockerLocation, getInactiveLockers, activateMultipleLockers, deleteLocker } from '../services/lockerService.js';
import { findCardByUserId } from '../services/rfidCardService.js';
import { findUserById } from '../services/userService.js';
import { sendCmdControl } from '../services/mqttService.js';
import { addLog } from '../services/logService.js';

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
        if (!locker.is_active) {
            return res.status(400).json({ message: 'Locker is not active' });
        }
        if (locker.isLocked) {
            return res.status(400).json({ message: 'Locker is locked' });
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

        //check card (optional - allow users without cards)
        let card = null;
        let cardId = null;
        try {
            card = await findCardByUserId(user.id);
            if (card) {
                const currentDate = new Date();
                if (currentDate > card.expiryDate) {
                    return res.status(400).json({ message: 'Card is expired' });
                }
                // Kiểm tra thẻ đã được admin kích hoạt chưa
                if (card.status !== 'ACTIVE') {
                    return res.status(400).json({ message: 'Card is not active' });
                }

                // Kiểm tra user có tự khóa thẻ không
                if (card.isLocked) {
                    return res.status(400).json({ message: 'Card is locked by user' });
                }
                cardId = card.cardId;
            }
        } catch (error) {
            // User doesn't have a card yet - allow the request
            card = null;
            cardId = null;
        }

        //chi duoc muon 1 tu
        const lockersInUse = await getAllLockers();
        const userLockersInUse = lockersInUse.filter(l => l.user_use === user.id && l.status === 'IN_USE');
        if (userLockersInUse.length > 0) {
            return res.status(400).json({ message: 'User is already using a locker' });
        }

        // Cập nhật database ngay lập tức
        await updateLockerBorrow(lockerId, user.id);

        // Thêm log ngay lập tức với status PENDING
        try {
            await addLog({
                userId: user.id,
                userType: 'USER',
                lockerId: lockerId,
                action: 'BORROW',
                method: 'MOBILE_APP',
                status: 'PENDING'
            });
        } catch (logError) {
            console.error('Error creating log:', logError);
            // Không throw error, chỉ log để không ảnh hưởng đến response
        }

        // Gửi command đến MQTT server (nếu không có card, gửi "USERNOCARD")
        sendCmdControl(lockerId, JSON.stringify({ cardId: cardId || "USERNOCARD", cmd: "borrow" }));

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

        //check card (optional - allow users without cards)
        let card = null;
        let cardId = null;
        try {
            card = await findCardByUserId(user.id);
            if (card) {
                cardId = card.cardId;
            }
        } catch (error) {
            // User doesn't have a card yet - allow the request
            card = null;
            cardId = null;
        }

        // Cập nhật database ngay lập tức
        await updateLockerReturn(lockerId);

        // Thêm log ngay lập tức với status PENDING
        try {
            await addLog({
                userId: user.id,
                userType: 'USER',
                lockerId: lockerId,
                action: 'RETURN',
                method: 'MOBILE_APP',
                status: 'PENDING'
            });
        } catch (logError) {
            console.error('Error creating log:', logError);
            // Không throw error, chỉ log để không ảnh hưởng đến response
        }

        // Gửi command đến MQTT server (nếu không có card, gửi "USERNOCARD")
        sendCmdControl(lockerId, JSON.stringify({ cardId: cardId || "USERNOCARD", cmd: "return" }));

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

        //check card (optional - allow users without cards)
        let card = null;
        let cardId = null;
        try {
            card = await findCardByUserId(user.id);
            if (card) {
                cardId = card.cardId;
            }
        } catch (error) {
            // User doesn't have a card yet - allow the request
            card = null;
            cardId = null;
        }

        // Thêm log ngay lập tức với status PENDING (mở tủ không cần cập nhật database)
        try {
            await addLog({
                userId: user.id,
                userType: 'USER',
                lockerId: lockerId,
                action: 'OPEN',
                method: 'MOBILE_APP',
                status: 'PENDING'
            });
        } catch (logError) {
            console.error('Error creating log:', logError);
            // Không throw error, chỉ log để không ảnh hưởng đến response
        }

        // Gửi command đến MQTT server (nếu không có card, gửi "USERNOCARD")
        sendCmdControl(lockerId, JSON.stringify({ cardId: cardId || "USERNOCARD", cmd: "open" }));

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

        // Cập nhật database ngay lập tức
        await updateLockerReturn(lockerId);

        //Thêm log ngay lập tức với status SUCCESS
        try {
            await addLog({
                userId: req.user.id, // Admin user ID
                userType: 'ADMIN',
                lockerId: lockerId,
                action: 'RESET',
                method: 'ADMIN_SYSTEM',
                status: 'SUCCESS'
            });
        } catch (logError) {
            console.error('Error creating log:', logError);
            // Không throw error, chỉ log để không ảnh hưởng đến response
        }

        // Gửi command đến MQTT server
        sendCmdControl(lockerId, JSON.stringify({ cardId: "admin", cmd: "reset" }));

        return res.status(200).json({ message: 'Locker reset successfully' });
    } catch (error) {
        console.error('Error handling reset request:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const handleGetAllLockers = async (req, res) => {
    try {
        const lockers = await getAllLockers();
        return res.status(200).json({ lockers: lockers });
    } catch (error) {
        console.error('Error fetching lockers:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const handleGetAllLockersForAdmin = async (req, res) => {
    try {
        const lockers = await getAllLockersForAdmin();
        return res.status(200).json({ lockers: lockers });
    } catch (error) {
        console.error('Error fetching lockers for admin:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const handleUpdateLockerActiveStatus = async (req, res) => {
    const { lockerId } = req.params;
    const { isActive } = req.body;

    if (!lockerId) {
        return res.status(400).json({ message: 'Locker ID is required' });
    }

    if (typeof isActive !== 'boolean') {
        return res.status(400).json({ message: 'isActive must be a boolean value' });
    }

    try {
        //check locker
        const locker = await findLockerById(lockerId);
        if (!locker) {
            return res.status(404).json({ message: 'Locker not found' });
        }

        const updatedLocker = await updateLockerActiveStatus(lockerId, isActive);

        return res.status(200).json({
            message: `Locker ${isActive ? 'activated' : 'deactivated'} successfully`,
            locker: updatedLocker
        });
    } catch (error) {
        console.error('Error updating locker active status:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const handleUpdateLockerLockStatus = async (req, res) => {
    const { lockerId } = req.params;
    const { isLocked } = req.body;

    if (!lockerId) {
        return res.status(400).json({ message: 'Locker ID is required' });
    }

    if (typeof isLocked !== 'boolean') {
        return res.status(400).json({ message: 'isLocked must be a boolean value' });
    }

    try {
        //check locker
        const locker = await findLockerById(lockerId);
        if (!locker) {
            return res.status(404).json({ message: 'Locker not found' });
        }

        const updatedLocker = await updateLockerLockStatus(lockerId, isLocked);

        return res.status(200).json({
            message: `Locker ${isLocked ? 'locked' : 'unlocked'} successfully`,
            locker: updatedLocker
        });
    } catch (error) {
        console.error('Error updating locker lock status:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const handleUpdateLockerLocation = async (req, res) => {
    const { lockerId } = req.params;
    const { location } = req.body;

    if (!lockerId) {
        return res.status(400).json({ message: 'Locker ID is required' });
    }

    if (!location || typeof location !== 'string' || location.trim() === '') {
        return res.status(400).json({ message: 'Location is required and must be a non-empty string' });
    }

    try {
        //check locker
        const locker = await findLockerById(lockerId);
        if (!locker) {
            return res.status(404).json({ message: 'Locker not found' });
        }

        const updatedLocker = await updateLockerLocation(lockerId, location.trim());

        return res.status(200).json({
            message: 'Locker location updated successfully',
            locker: updatedLocker
        });
    } catch (error) {
        console.error('Error updating locker location:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const handleGetInactiveLockers = async (req, res) => {
    try {
        const lockers = await getInactiveLockers();
        return res.status(200).json({
            lockers: lockers,
            count: lockers.length
        });
    } catch (error) {
        console.error('Error fetching inactive lockers:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const handleActivateMultipleLockers = async (req, res) => {
    const { lockerIds } = req.body;

    if (!lockerIds || !Array.isArray(lockerIds) || lockerIds.length === 0) {
        return res.status(400).json({ message: 'lockerIds is required and must be a non-empty array' });
    }

    // Validate all items in array are strings
    if (!lockerIds.every(id => typeof id === 'string' && id.trim() !== '')) {
        return res.status(400).json({ message: 'All locker IDs must be non-empty strings' });
    }

    try {
        const result = await activateMultipleLockers(lockerIds);

        return res.status(200).json({
            message: `Successfully activated ${result.updatedCount} locker(s)`,
            updatedCount: result.updatedCount,
            activatedLockers: result.activatedLockers
        });
    } catch (error) {
        console.error('Error activating multiple lockers:', error);
        return res.status(500).json({ message: error.message || 'Internal server error' });
    }
}


const handleDeleteLocker = async (req, res) => {
    const { lockerId } = req.params;

    if (!lockerId) {
        return res.status(400).json({ message: 'Locker ID is required' });
    }

    try {
        await deleteLocker(lockerId);
        return res.status(200).json({ message: 'Locker deleted successfully' });
    } catch (error) {
        console.error('Error deleting locker:', error);
        if (error.message.includes('Locker not found')) {
            return res.status(404).json({ message: 'Locker not found' });
        }
        return res.status(500).json({ message: error.message || 'Internal server error' });
    }
}

export { handleBorrowRequest, handleReturnRequest, handleOpenRequest, handleGetAllLockers, handleGetAllLockersForAdmin, handleResetRequest, handleUpdateLockerActiveStatus, handleUpdateLockerLockStatus, handleUpdateLockerLocation, handleGetInactiveLockers, handleActivateMultipleLockers, handleDeleteLocker };