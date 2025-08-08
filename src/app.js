import express from 'express';
import dotenv from 'dotenv';
import sequelize from './config/db.js';
import cookieParser from 'cookie-parser';
import cors  from 'cors';
import './services/mqttService.js';

//import models
import User from './models/userModel.js';
import Card from './models/rfidCardModel.js';
import Locker from './models/lockerModel.js';
import Notification from './models/notificationModel.js';
import UseLog from './models/useLog.js';
import mqtt from 'mqtt';

import {createUser} from './services/userService.js';
import {createCard} from './services/rfidCardService.js';
import {createLocker} from './services/lockerService.js';

import userRoutes from './routes/userRoute.js';
import lockerRoute from './routes/lockerRoute.js';

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "50mb" })); // To parse JSON data in the req.body
app.use(express.urlencoded({ extended: true })); // nhận dữ liệu từ form của request cho phép dữ liệu phức tạp, object lồng nhau
app.use(cookieParser());
app.use(cors({ origin: 'http://localhost:3000' }));

//Routes
app.use('/api/users', userRoutes);
app.use('/api/control', lockerRoute);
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
    const locker = await createLocker({
        lockerId: 'esp32_01',
        location: 'HUST_Library_01_01',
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

