import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db.js";
import User from "./userModel.js";
import Guest from "./guestModel.js";

class Locker extends Model { }

Locker.init(
    {
        id: {
            type: DataTypes.STRING,
            primaryKey: true,
        },
        location: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        status: {
            type: DataTypes.ENUM("FREE", "IN_USE", "OUT_OF_SERVICE"),
            defaultValue: "FREE",
            allowNull: false,
        },
        connection_status: {
            type: DataTypes.ENUM("CONNECTED", "DISCONNECTED"),
            defaultValue: "DISCONNECTED",
            allowNull: false,
        },
        user_use: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: null,
        },
        user_use_type: {
            type: DataTypes.ENUM("USER", "GUEST", "NONE"),
            defaultValue: "NONE",
            allowNull: false,
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            allowNull: false,
        },
        isLocked: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            allowNull: false,
        }
    },
    {
        sequelize,
        modelName: "Locker",
        tableName: "lockers",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
)

// Associations
Locker.belongsTo(User, {
    foreignKey: 'user_use',
    as: 'user',
    constraints: false // Allow polymorphic association
});

Locker.belongsTo(Guest, {
    foreignKey: 'user_use',
    as: 'guest',
    constraints: false // Allow polymorphic association
});

// Optional: Reverse association if needed, but ensure constraints are false
User.hasOne(Locker, {
    foreignKey: 'user_use',
    as: 'locker',
    constraints: false
});

export default Locker;