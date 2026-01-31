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



import userRoutes from './routes/userRoute.js';
import lockerRoute from './routes/lockerRoute.js';
import logRoute from './routes/logRoute.js';
import notificationRoute from './routes/notificationRoute.js';
import cardRoute from './routes/cardRoute.js';
import guestRoute from './routes/guestRoute.js';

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


// Set up Card-Guest association (avoiding circular dependency)
Card.hasOne(Guest, {
    foreignKey: "cardId",
    as: "guest",
});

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
await sequelize.sync({ force: true })
    .then(() => {
        console.log('All models were synchronized successfully.');
    })
    .catch((error) => {
        console.error('Error synchronizing models:', error);
    });

try {
    const user = await createUser({
        username: 'haovv215572',
        password: '23102003',
        email: 'hao.vv215572@sis.hust.edu.vn',
        fullName: 'Vu Van Hao',
    });
} catch (error) {
    console.error('Error creating user:', error.message);
}

try {
    const user = await createUser({
        username: 'haovv215572e',
        password: '23102003',
        email: 'hao.vv215572e@sis.hust.edu.vn',
        fullName: 'Vu Van HaoHao',
    });
} catch (error) {
    console.error('Error creating user:', error.message);
}
try {
    const user = await createUser({
        username: 'admin',
        password: 'admin',
        email: 'admin@hust.edu.vn',
        fullName: 'Administrator',
        role: 'ADMIN',
    });
} catch (error) {
    console.error('Error creating user:', error.message);
}
try {
    const user = await createUser({
        username: 'nguyenvana',
        password: '123456', // Password mặc định, có thể thay đổi sau
        email: 'a.nguyenvan@hust.edu.vn',
        fullName: 'Nguyễn Văn A',
    });
} catch (error) {
    console.error('Error creating user:', error.message);
}

try {
    const lockers = await createLocker({
        lockerId: 'esp32_01',
        location: 'HUST_Library_01_01',
        is_active: true,
    });
} catch (error) {
    console.error('Error creating locker:', error.message);
}
try {
    const lockers = await createLocker({
        lockerId: 'esp32_02',
        location: 'HUST_Library_01_02',
        status: "FREE",
        connection_status: "CONNECTED",
        is_active: true,
    });
} catch (error) {
    console.error('Error creating locker:', error.message);
}
try {
    const lockers = await createLocker({
        lockerId: 'esp32_03',
        location: 'HUST_Library_01_03',
        status: "FREE",
        connection_status: "CONNECTED",
        is_active: true,
    });
} catch (error) {
    console.error('Error creating locker:', error.message);
}

try {
    const lockers = await createLocker({
        lockerId: 'esp32_04',
        location: 'HUST_Library_01_04',
        status: "IN_USE",
        connection_status: "CONNECTED",
        user_use: 2,
        user_use_type: 'USER',
        is_active: true,
    });
} catch (error) {
    console.error('Error creating locker:', error.message);
}

try {
    const card = await createCard({
        cardId: 'CC 86 35 03',
        userId: 1,
    });
} catch (error) {
    console.error('Error creating card:', error.message);
}
try {
    const card = await createCard({
        cardId: 'CX 89 36 03',
        userId: 2,
    });
} catch (error) {
    console.error('Error creating card:', error.message);
}

// Create guest cards
try {
    const card = await createCard({
        cardId: 'GUEST_001',
        userId: null,
        cardType: 'GUEST',
    });
} catch (error) {
    console.error('Error creating guest card:', error.message);
}
try {
    const card = await createCard({
        cardId: 'GUEST_002',
        userId: null,
        cardType: 'GUEST',
    });
} catch (error) {
    console.error('Error creating guest card:', error.message);
}
try {
    const card = await createCard({
        cardId: 'GUEST_003',
        userId: null,
        cardType: 'GUEST',
    });
} catch (error) {
    console.error('Error creating guest card:', error.message);
}
try {
    const card = await createCard({
        cardId: 'GUEST_004',
        userId: null,
        cardType: 'GUEST',
    });
} catch (error) {
    console.error('Error creating guest card:', error.message);
}
try {
    const card = await createCard({
        cardId: 'GUEST_005',
        userId: null,
        cardType: 'GUEST',
    });
} catch (error) {
    console.error('Error creating guest card:', error.message);
}

try {
    const notification = await createNotification({
        title: 'Nhắc nhở trả tủ',
        content: 'Bạn đã mượn tủ 01 từ 2 ngày trước. Vui lòng trả lại tủ đúng hạn để tránh bị phạt.',
        userId: 1,
    });
} catch (error) {
    console.error('Error creating notification:', error.message);
}

try {
    const notification = await createNotification({
        title: 'Trả tủ thành công',
        content: 'Bạn đã trả tủ 01 thành công. Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi.',
        userId: 1,
    });
} catch (error) {
    console.error('Error creating notification:', error.message);
}

try {
    const notification = await createNotification({
        title: 'Tủ lỗi',
        content: 'Tủ 01 gặp sự cố không thể mở được. Chúng tôi đang khắc phục sự cố này. Xin lỗi vì sự bất tiện này.',
        userId: null,
        type: "SYSTEM",
    });
} catch (error) {
    console.error('Error creating notification:', error.message);
}


//add log onto db
try {
    const log = await addLog({
        userId: 1,
        userType: 'USER',
        lockerId: 'esp32_01',
        action: 'BORROW',
        method: 'RFID_CARD',
    });
} catch (error) {
    console.error('Error creating log:', error.message);
}
try {
    const log = await addLog({
        userId: 1,
        userType: 'USER',
        lockerId: 'esp32_01',
        action: 'RETURN',
        method: 'MOBILE_APP',
    });
} catch (error) {
    console.error('Error creating log:', error.message);
}

try {
    const log = await addLog({
        userId: 1,
        userType: 'USER',
        lockerId: 'esp32_01',
        action: 'OPEN',
        method: 'MOBILE_APP',
    });
} catch (error) {
    console.error('Error creating log:', error.message);
}

try {
    const log = await addLog({
        userId: 3,
        userType: 'ADMIN',
        lockerId: 'esp32_01',
        action: 'RESET',
        method: 'ADMIN_SYSTEM',
    });
} catch (error) {
    console.error('Error creating log:', error.message);
}

