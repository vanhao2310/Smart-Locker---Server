import sequelize from "../config/db.js";
import { DataTypes, Model } from "sequelize";
import User from "./userModel.js";

class Notification extends Model { }
Notification.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        content: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        isRead: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            allowNull: false,
        },
        type: {
            type: DataTypes.ENUM("SYSTEM", "WARNING-USER", "INFO"),
            defaultValue: "INFO",
            allowNull: false,
        }
    },
    {
        sequelize,
        modelName: "Notification",
        tableName: "notifications",
        createdAt: "created_at",
        updatedAt: false,
    }
);

//type SYSTEM : notification from system to all users
//type WARNING-USER : notification from system to specific user about warning
//type INFO : notification from system to specific user about information
// Define the association
User.hasMany(Notification, {
    foreignKey: {
        name: "userId",
        allowNull: true,
    },
});
Notification.belongsTo(User, {
    foreignKey: {
        name: "userId",
        allowNull: true,
    },
});

export default Notification;