import Locker from '../models/lockerModel.js';

const createLocker = async (lockerData) => {
    try {
        const { lockerId, location } = lockerData;
        const newLocker = await Locker.create({
            id: lockerId,
            location: location,
            status: lockerData.status || 'FREE',
            connection_status: lockerData.connection_status || 'DISCONNECTED',
            user_use: lockerData.user_use || null,
        });
        return newLocker;
    } catch (error) {
        throw new Error('Error creating locker');
    }
}

const findLockerById = async (lockerId) => {
    try {
        const locker = await Locker.findByPk(lockerId);
        if (!locker) {
            throw new Error('Locker not found');
        }
        return locker;
    } catch (error) {
        throw new Error('Error finding locker by ID');
    }
}

const updateLockerBorrow = async (lockerId, userId) => {
    try {
        const locker = await findLockerById(lockerId);
        if (locker) {
            locker.user_use = userId;
            locker.status = 'IN_USE';
            await locker.save();
            return locker;
        } else {
            throw new Error('Locker not found');
        }
    } catch (error) {
        throw new Error('Error updating locker borrow status');
    }
}

const updateLockerReturn = async (lockerId) => {
    try {
        const locker = await findLockerById(lockerId);
        if (locker) {
            locker.user_use = null;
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
        const lockers = await Locker.findAll();
        return lockers;
    } catch (error) {
        throw new Error('Error retrieving lockers');
    }
}

export { createLocker, findLockerById, updateLockerBorrow, updateLockerReturn, updateLockerConnectionStatus, getAllLockers };