import Locker from '../models/lockerModel.js';
import User from '../models/userModel.js';
import Guest from '../models/guestModel.js';
import Log from '../models/useLog.js';

const createLocker = async (lockerData) => {
    try {
        const { lockerId, location, status, connection_status, user_use, user_use_type, is_active, isLocked } = lockerData;
        const newLocker = await Locker.create({
            id: lockerId,
            location: location,
            status: status || 'FREE',
            connection_status: connection_status || 'DISCONNECTED',
            user_use: user_use || null,
            user_use_type: user_use_type || 'NONE',
            is_active: is_active || false,
            isLocked: isLocked || false
        });
        return newLocker;
    } catch (error) {
        // console.error('Error creating locker:', error);
        throw new Error('Error creating locker');
    }
}

const findLockerById = async (lockerId) => {
    try {
        const locker = await Locker.findByPk(lockerId);
        if (!locker) {
            return null;
        }
        return locker;
    } catch (error) {
        throw new Error('Error finding locker by ID' + error.message);
    }
}

const updateLockerBorrow = async (lockerId, userId, userType = 'USER') => {
    try {
        const locker = await findLockerById(lockerId);
        if (!locker) {
            throw new Error('Locker not found');
        }

        locker.user_use = userId;
        locker.user_use_type = userType;
        locker.status = 'IN_USE';
        await locker.save();
        return locker;
    } catch (error) {
        throw new Error('Error updating locker borrow status' + error.message);
    }
}

const updateLockerReturn = async (lockerId) => {
    try {
        const locker = await findLockerById(lockerId);
        if (locker) {
            locker.user_use = null;
            locker.user_use_type = 'NONE';
            locker.status = 'FREE';
            await locker.save();
            return locker;
        } else {
            throw new Error('Locker not found');
        }
    } catch (error) {
        throw new Error('Error updating locker return status');
    }
}

const updateLockerConnectionStatus = async (lockerId, status) => {
    try {
        const locker = await findLockerById(lockerId);
        if (locker) {
            locker.connection_status = status;
            await locker.save();
            return locker;
        } else {
            throw new Error('Locker not found');
        }
    } catch (error) {
        throw new Error('Error updating locker connection status');
    }
}

const getAllLockers = async () => {
    try {
        //chỉ trả về các tủ đã được active
        const lockers = await Locker.findAll({
            where: {
                is_active: true
            }
        });
        return lockers;
    } catch (error) {
        throw new Error('Error retrieving lockers');
    }
}

const getAllLockersForAdmin = async () => {
    try {
        const lockers = await Locker.findAll({
            include: [
                {
                    model: User,
                    as: 'user',
                    required: false,
                    attributes: ['id', 'fullName', 'email']
                },
                {
                    model: Guest,
                    as: 'guest',
                    required: false,
                    attributes: ['guest_id', 'fullName']
                }
            ]
        });
        // Map lại data để chỉ lấy các trường user cần thiết trực tiếp trong locker object
        return lockers.map(locker => {
            const lockerData = locker.toJSON();

            if (lockerData.user_use_type === 'GUEST') {
                lockerData.userId = lockerData.user_use;
                lockerData.userFullName = lockerData.guest ? lockerData.guest.fullName : null;
                lockerData.userEmail = "GUEST";
                lockerData.userType = 'GUEST';
            } else if (lockerData.user_use_type === 'USER') {
                lockerData.userId = lockerData.user_use;
                lockerData.userFullName = lockerData.user ? lockerData.user.fullName : null;
                lockerData.userEmail = lockerData.user ? lockerData.user.email : null;
                lockerData.userType = 'USER';
            } else {
                lockerData.userId = null;
                lockerData.userFullName = null;
                lockerData.userEmail = null;
                lockerData.userType = 'NONE';
            }

            delete lockerData.user;
            delete lockerData.guest;
            return lockerData;
        });
    } catch (error) {
        throw new Error('Error retrieving lockers for admin');
    }
}

const updateLockerActiveStatus = async (lockerId, isActive) => {
    try {
        const locker = await findLockerById(lockerId);
        if (locker) {
            locker.is_active = isActive;
            await locker.save();
            return locker;
        } else {
            throw new Error('Locker not found');
        }
    } catch (error) {
        throw new Error('Error updating locker active status');
    }
}

const updateLockerLockStatus = async (lockerId, isLocked) => {
    try {
        const locker = await findLockerById(lockerId);
        if (locker) {
            locker.isLocked = isLocked;
            await locker.save();
            return locker;
        } else {
            throw new Error('Locker not found');
        }
    } catch (error) {
        throw new Error('Error updating locker lock status');
    }
}

const updateLockerLocation = async (lockerId, location) => {
    try {
        const locker = await findLockerById(lockerId);
        if (locker) {
            locker.location = location;
            await locker.save();
            return locker;
        } else {
            throw new Error('Locker not found');
        }
    } catch (error) {
        throw new Error('Error updating locker location');
    }
}

const getInactiveLockers = async () => {
    try {
        const lockers = await Locker.findAll({
            where: {
                is_active: false
            },
            attributes: ['id', 'location', 'status', 'connection_status', 'is_active', 'isLocked']
        });
        return lockers;
    } catch (error) {
        throw new Error('Error retrieving inactive lockers');
    }
}

const activateMultipleLockers = async (lockerIds) => {
    try {
        if (!Array.isArray(lockerIds) || lockerIds.length === 0) {
            throw new Error('Locker IDs array is required and must not be empty');
        }

        const result = await Locker.update(
            { is_active: true },
            {
                where: {
                    id: lockerIds,
                    is_active: false
                }
            }
        );

        // Lấy lại danh sách các tủ đã được kích hoạt
        const activatedLockers = await Locker.findAll({
            where: {
                id: lockerIds,
                is_active: true
            }
        });

        return {
            updatedCount: result[0],
            activatedLockers: activatedLockers
        };
    } catch (error) {
        throw new Error('Error activating multiple lockers: ' + error.message);
    }
}

const deleteLocker = async (lockerId) => {
    try {
        const locker = await findLockerById(lockerId);
        if (!locker) {
            throw new Error('Locker not found');
        }
        await locker.destroy();
        return true;
    } catch (error) {
        throw new Error('Error deleting locker: ' + error.message);
    }
}

export { createLocker, findLockerById, updateLockerBorrow, updateLockerReturn, updateLockerConnectionStatus, getAllLockers, getAllLockersForAdmin, updateLockerActiveStatus, updateLockerLockStatus, updateLockerLocation, getInactiveLockers, activateMultipleLockers, deleteLocker };