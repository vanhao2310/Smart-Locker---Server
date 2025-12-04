import RegisterCard from '../models/registerCardModel.js';
import User from '../models/userModel.js';

const createRegisterRequest = async (userId) => {
    try {
        const newRequest = await RegisterCard.create({
            user_id: userId,
            process_status: 'REQUEST',
        });
        return newRequest;
    } catch (error) {
        throw new Error('Error creating register card request: ' + error.message);
    }
}

const getAllRegisterRequests = async () => {
    try {
        const requests = await RegisterCard.findAll({
            include: [
                {
                    model: User,
                    as: 'user',
                    required: true,
                    attributes: ['id', 'fullName', 'email', 'username']
                }
            ],
            order: [['created_at', 'DESC']]
        });
        return requests;
    } catch (error) {
        throw new Error('Error retrieving register card requests: ' + error.message);
    }
}

const getRegisterRequestById = async (requestId) => {
    try {
        const request = await RegisterCard.findByPk(requestId, {
            include: [
                {
                    model: User,
                    as: 'user',
                    required: true,
                    attributes: ['id', 'fullName', 'email', 'username']
                }
            ]
        });
        if (!request) {
            throw new Error('Register card request not found');
        }
        return request;
    } catch (error) {
        throw new Error('Error finding register card request: ' + error.message);
    }
}

const updateRegisterStatus = async (requestId, status) => {
    try {
        const request = await getRegisterRequestById(requestId);
        request.process_status = status;
        await request.save();
        return request;
    } catch (error) {
        throw new Error('Error updating register card status: ' + error.message);
    }
}

const cancelRegisterRequest = async (requestId, userId) => {
    try {
        const request = await getRegisterRequestById(requestId);
        
        // Kiểm tra request có thuộc về user này không
        if (request.user_id !== userId) {
            throw new Error('You do not have permission to cancel this request');
        }
        
        // Chỉ cho phép hủy nếu status là REQUEST hoặc PENDING
        if (request.process_status !== 'REQUEST' && request.process_status !== 'PENDING') {
            throw new Error(`Cannot cancel request with status: ${request.process_status}`);
        }
        
        // Xóa request
        await request.destroy();
        return { message: 'Register request cancelled successfully' };
    } catch (error) {
        throw new Error('Error cancelling register card request: ' + error.message);
    }
}

export { createRegisterRequest, getAllRegisterRequests, getRegisterRequestById, updateRegisterStatus, cancelRegisterRequest };

