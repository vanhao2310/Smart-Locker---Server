import { createGuest, findAllGuests, findGuestById } from '../services/guestService.js';
import { sendGuestDataToMQTT } from '../services/mqttService.js';

const handleCreateGuest = async (req, res) => {
    try {
        const { fullName } = req.body;
        
        if (!fullName || typeof fullName !== 'string' || fullName.trim() === '') {
            return res.status(400).json({ message: 'fullName is required and must be a non-empty string' });
        }
        
        const guest = await createGuest({ fullName: fullName.trim() });
        
        // Publish message lên MQTT để phần cứng ghi hashData vào thẻ
        sendGuestDataToMQTT({
            guestId: guest.guest_id,
            fullName: guest.fullName,
            hashData: guest.hashData
        });
        
        res.status(201).json({ 
            message: 'Guest created successfully',
            guest: guest
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleCreateGuest', error.message);
    }
}

const handleGetAllGuests = async (req, res) => {
    try {
        const guests = await findAllGuests();
        res.status(200).json({ 
            guests: guests,
            count: guests.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.log('error in handleGetAllGuests', error.message);
    }
}

const handleGetGuestById = async (req, res) => {
    try {
        const { guestId } = req.params;
        const guest = await findGuestById(guestId);
        res.status(200).json({ guest: guest });
    } catch (error) {
        res.status(404).json({ error: error.message });
        console.log('error in handleGetGuestById', error.message);
    }
}

export { handleCreateGuest, handleGetAllGuests, handleGetGuestById };

