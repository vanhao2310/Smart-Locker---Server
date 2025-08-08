import sequelize from "../config/db.js";
import { DataTypes, Model } from "sequelize";
import User from "./userModel.js";

class Notification extends Model {}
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
    },
    {
        sequelize,
        modelName: "Notification",
        tableName: "notifications",
        createdAt: "created_at",
        updatedAt: false,
    }
);


// Define the association
User.hasMany(Notification, {
    foreignKey: {
        name: "userId",
        allowNull: false,
    },
});
Notification.belongsTo(User, {
    foreignKey: "userId",
});

export default Notification;