
import sequelize from "../config/db.js";

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('Kết nối thành công đến cơ sở dữ liệu.');
  } catch (error) {
    console.error('Không thể kết nối đến cơ sở dữ liệu:', error);
  }
}

testConnection();