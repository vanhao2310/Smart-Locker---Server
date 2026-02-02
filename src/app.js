import express from 'express';
import dotenv from 'dotenv';
import sequelize from './config/db.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import './services/mqttService.js';

//import models
import mqtt from 'mqtt';

import { createUser } from './services/userService.js';
import { createCard } from './services/rfidCardService.js';
import { createLocker } from './services/lockerService.js';
import { createNotification } from './services/notificationService.js';
import { addLog } from './services/logService.js';
import { createGuest } from './services/guestService.js';



import userRoutes from './routes/userRoute.js';
import lockerRoute from './routes/lockerRoute.js';
import logRoute from './routes/logRoute.js';
import notificationRoute from './routes/notificationRoute.js';
import cardRoute from './routes/cardRoute.js';
import guestRoute from './routes/guestRoute.js';

// Import models to// Set up Card-Guest association (avoiding circular dependency) -> Moved to model definition to support polymorphic userId
Card.belongsTo(Guest, {
    foreignKey: "userId",
    as: "guest",
    constraints: false
});

Guest.belongsTo(Card, {
    foreignKey: "cardId",
    as: "card",
});


// Import models to set up associations
import Card from './models/rfidCardModel.js';
import Guest from './models/guestModel.js';
import RegisterCard from './models/registerCardModel.js';
import { ENUM } from 'sequelize';


dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "50mb" })); // To parse JSON data in the req.body
app.use(express.urlencoded({ extended: true })); // nhận dữ liệu từ form của request cho phép dữ liệu phức tạp, object lồng nhau
app.use(cookieParser());
app.use(cors({
    origin: "http://localhost:5000",  // FE running here
    credentials: true
}));

//Routes
app.use('/api/users', userRoutes);
app.use('/api/control', lockerRoute);
app.use('/api/logs', logRoute);
app.use('/api/notifications', notificationRoute);
app.use('/api/cards', cardRoute);
app.use('/api/guests', guestRoute);


//test db connection
sequelize
    .authenticate()
    .then(() => {
        console.log('Database connection has been established successfully.');
    })
    .catch((err) => {
        console.error('Unable to connect to the database:', err);
    });

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});



//sync models
await sequelize.sync()
    .then(() => {
        console.log('All models were synchronized successfully.');
    })
    .catch((error) => {
        console.error('Error synchronizing models:', error);
    });

// try {
//     const user = await createUser({
//         username: 'haovv215572',
//         password: '23102003',
//         email: 'hao.vv215572@sis.hust.edu.vn',
//         fullName: 'Vu Van Hao',
//     });
// } catch (error) {
//     console.error('Error creating user:', error.message);
// }

// try {
//     const user = await createUser({
//         username: 'haovv215572e',
//         password: '23102003',
//         email: 'hao.vv215572e@sis.hust.edu.vn',
//         fullName: 'Vu Van HaoHao',
//     });
// } catch (error) {
//     console.error('Error creating user:', error.message);
// }
// try {
//     const user = await createUser({
//         username: 'admin',
//         password: 'admin',
//         email: 'admin@hust.edu.vn',
//         fullName: 'Administrator',
//         role: 'ADMIN',
//     });
// } catch (error) {
//     console.error('Error creating user:', error.message);
// }
// try {
//     const user = await createUser({
//         username: 'nguyenvana',
//         password: '123456',
//         email: 'a.nguyenvan@hust.edu.vn',
//         fullName: 'Nguyễn Văn A',
//     });
// } catch (error) {
//     console.error('Error creating user:', error.message);
// }

// try {
//     const lockers = await createLocker({
//         lockerId: 'esp32_01',
//         location: 'HUST_Library_01_01',
//         is_active: true,
//     });
// } catch (error) {
//     console.error('Error creating locker:', error.message);
// }
// try {
//     const lockers = await createLocker({
//         lockerId: 'esp32_02',
//         location: 'HUST_Library_01_02',
//         status: "FREE",
//         is_active: true,
//     });
// } catch (error) {
//     console.error('Error creating locker:', error.message);
// }
// try {
//     const lockers = await createLocker({
//         lockerId: 'esp32_03',
//         location: 'HUST_Library_01_03',
//         status: "FREE",
//         is_active: true,
//     });
// } catch (error) {
//     console.error('Error creating locker:', error.message);
// }

// try {
//     const lockers = await createLocker({
//         lockerId: 'esp32_04',
//         location: 'HUST_Library_01_04',
//         status: "FREE",
//         user_use: null,
//         user_use_type: 'NONE',
//         is_active: false,
//     });
// } catch (error) {
//     console.error('Error creating locker:', error.message);
// }

// try {
//     const card = await createCard({
//         cardId: 'CC 86 35 03',
//         userId: 1,
//         cardType: 'USER',
//     });
// } catch (error) {
//     console.error('Error creating card:', error.message);
// }
// try {
//     const card = await createCard({
//         cardId: 'CX 89 36 03',
//         userId: 2,
//         cardType: 'USER',
//     });
// } catch (error) {
//     console.error('Error creating card:', error.message);
// }

// // Create guest cards
// try {
//     const card = await createCard({
//         cardId: 'CX 89 36 04',
//         userId: null,
//         cardType: 'GUEST',
//     });
// } catch (error) {
//     console.error('Error creating card:', error.message);
// }

// try {
//     const card = await createCard({
//         cardId: 'FB AC 41 21',
//         userId: null,
//         cardType: 'GUEST',
//     });
// } catch (error) {
//     console.error('Error creating card:', error.message);
// }

// try {
//     const card = await createCard({
//         cardId: 'CD 12 AB 01',
//         userId: null,
//         cardType: 'GUEST',
//     });
// } catch (error) {
//     console.error('Error creating card:', error.message);
// }

// try {
//     const card = await createCard({
//         cardId: 'CF 92 35 03',
//         userId: null,
//         cardType: 'GUEST',
//     });
// } catch (error) {
//     console.error('Error creating card:', error.message);
// }

// try {
//     const notification = await createNotification({
//         title: 'Nhắc nhở trả tủ',
//         content: 'Bạn đã mượn tủ 01 từ 2 ngày trước. Vui lòng trả lại tủ đúng hạn để tránh bị phạt.',
//         userId: 1,
//     });
// } catch (error) {
//     console.error('Error creating notification:', error.message);
// }

// try {
//     const notification = await createNotification({
//         title: 'Tủ lỗi',
//         content: 'Tủ 01 gặp sự cố không thể mở được. Chúng tôi đang khắc phục sự cố này. Xin lỗi vì sự bất tiện này.',
//         userId: null,
//         type: "SYSTEM",
//     });
// } catch (error) {
//     console.error('Error creating notification:', error.message);
// }

// try {
//     const notification = await createNotification({
//         title: 'Bảo trì hệ thống',
//         content: 'Hệ thống sẽ bảo trì vào lúc 00:00 ngày mai. Vui lòng không sử dụng dịch vụ trong thời gian này.',
//         userId: null,
//         type: "SYSTEM",
//     });
// } catch (error) {
//     console.error('Error creating notification:', error.message);
// }

// //add log onto db
// try {
//     const log = await addLog({
//         userId: 1,
//         userType: 'USER',
//         lockerId: 'esp32_01',
//         action: 'BORROW',
//         method: 'RFID_CARD',
//     });
// } catch (error) {
//     console.error('Error creating log:', error.message);
// }
// try {
//     const log = await addLog({
//         userId: 1,
//         userType: 'USER',
//         lockerId: 'esp32_01',
//         action: 'RETURN',
//         method: 'MOBILE_APP',
//     });
// } catch (error) {
//     console.error('Error creating log:', error.message);
// }

// try {
//     const log = await addLog({
//         userId: 1,
//         userType: 'USER',
//         lockerId: 'esp32_01',
//         action: 'OPEN',
//         method: 'MOBILE_APP',
//     });
// } catch (error) {
//     console.error('Error creating log:', error.message);
// }

// try {
//     const log = await addLog({
//         userId: 3,
//         userType: 'ADMIN',
//         lockerId: 'esp32_01',
//         action: 'RESET',
//         method: 'ADMIN_SYSTEM',
//     });
// } catch (error) {
//     console.error('Error creating log:', error.message);
// }

// try {
//     // Create guest 1
//     const guest1 = await createGuest({
//         fullName: 'Nguyễn Văn B',
//     });
//     guest1.isDelete = true;
//     guest1.status = "ACTIVE";
//     await guest1.save();

//     await addLog({
//         userId: guest1.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_01',
//         action: 'BORROW',
//         method: 'RFID_CARD',
//         status: 'SUCCESS'
//     });

//     await addLog({
//         userId: guest1.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_01',
//         action: 'OPEN',
//         method: 'RFID_CARD',
//         status: 'SUCCESS'
//     });

//     await addLog({
//         userId: guest1.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_01',
//         action: 'OPEN',
//         method: 'RFID_CARD',
//         status: 'SUCCESS'
//     });

//     await addLog({
//         userId: guest1.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_01',
//         action: 'RETURN',
//         method: 'RFID_CARD',
//         status: 'SUCCESS'
//     });

//     // Create guest 2
//     const guest2 = await createGuest({
//         fullName: 'Nguyễn Văn C',
//     });
//     guest2.isDelete = true;
//     guest2.status = "ACTIVE";
//     await guest2.save();

//     await addLog({
//         userId: guest2.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_02',
//         action: 'OPEN',
//         method: 'RFID_CARD',
//         status: 'SUCCESS'
//     });

//     await addLog({
//         userId: guest2.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_02',
//         action: 'OPEN',
//         method: 'RFID_CARD',
//         status: 'SUCCESS'
//     });

//     await addLog({
//         userId: guest2.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_02',
//         action: 'RETURN',
//         method: 'RFID_CARD',
//         status: 'SUCCESS'
//     });

// } catch (error) {
//     console.error('Error creating guest data:', error.message);
// }

// try {
//     // Guest 3
//     const guest3 = await createGuest({ fullName: 'Le Van C' });
//     guest3.status = "ACTIVE";
//     guest3.isDelete = true;
//     await guest3.save();

//     await addLog({
//         userId: guest3.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_03',
//         action: 'BORROW',
//         method: 'RFID_CARD',
//         status: 'SUCCESS'
//     });
//     await addLog({
//         userId: guest3.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_03',
//         action: 'RETURN',
//         method: 'RFID_CARD',
//         status: 'SUCCESS'
//     });

//     // Guest 4
//     const guest4 = await createGuest({ fullName: 'Tran Thi D' });
//     guest4.isDelete = true;
//     guest4.status = "ACTIVE";
//     await guest4.save();

//     await addLog({
//         userId: guest4.guest_id,
//         userType: 'GUEST',
//         lockerId: 'esp32_04',
//         action: 'OPEN',
//         method: 'RFID_CARD',
//         status: 'FAILED'
//     });

// } catch (error) {
//     console.error('Error creating additional guest data:', error.message);
// }

// try {
//     // Additional User Logs
//     // User 1
//     await addLog({ userId: 1, userType: 'USER', lockerId: 'esp32_01', action: 'OPEN', method: 'MOBILE_APP', status: 'SUCCESS' });
//     await addLog({ userId: 1, userType: 'USER', lockerId: 'esp32_01', action: 'BORROW', method: 'MOBILE_APP', status: 'SUCCESS' });
//     await addLog({ userId: 1, userType: 'USER', lockerId: 'esp32_01', action: 'RETURN', method: 'RFID_CARD', status: 'SUCCESS' });

//     // User 2
//     await addLog({ userId: 2, userType: 'USER', lockerId: 'esp32_02', action: 'BORROW', method: 'RFID_CARD', status: 'SUCCESS' });
//     await addLog({ userId: 2, userType: 'USER', lockerId: 'esp32_02', action: 'OPEN', method: 'MOBILE_APP', status: 'SUCCESS' });
//     await addLog({ userId: 2, userType: 'USER', lockerId: 'esp32_02', action: 'RETURN', method: 'MOBILE_APP', status: 'SUCCESS' });

//     // Admin Logs (User 3)
//     await addLog({ userId: 3, userType: 'ADMIN', lockerId: 'esp32_02', action: 'RESET', method: 'ADMIN_SYSTEM', status: 'SUCCESS' });
//     await addLog({ userId: 3, userType: 'ADMIN', lockerId: 'esp32_03', action: 'RESET', method: 'ADMIN_SYSTEM', status: 'SUCCESS' });
//     await addLog({ userId: 3, userType: 'ADMIN', lockerId: 'esp32_04', action: 'RESET', method: 'ADMIN_SYSTEM', status: 'SUCCESS' });

// } catch (error) {
//     console.error('Error creating additional logs:', error.message);
// }

// try {
//     // Notifications
//     await createNotification({
//         title: 'Nhắc nhở quy định',
//         content: 'Vui lòng không để đồ qua đêm tại tủ khu vực A.',
//         userId: 2,
//     });

//     await createNotification({
//         title: 'Thông báo hệ thống',
//         content: 'Hệ thống Smart Locker sẽ tạm ngừng hoạt động để nâng cấp server vào 2h sáng mai.',
//         userId: null,
//         type: 'SYSTEM'
//     });

// } catch (error) {
//     console.error('Error creating additional notifications:', error.message);
// }

