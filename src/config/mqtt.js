import mqtt from 'mqtt';
import dotenv from 'dotenv';

dotenv.config();

const options = {
    host: process.env.MQTT_HOST,
    port: process.env.MQTT_PORT || 8883,
    protocol: 'mqtts',
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD
}

const mqttClient = mqtt.connect(options);

export default mqttClient;