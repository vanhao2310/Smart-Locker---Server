import sequelize from "../config/db.js";
import { DataTypes, Model } from "sequelize";
import User from "./userModel.js";
import Locker from "./lockerModel.js";
import Guest from "./guestModel.js";

const UseLog = sequelize.define(
    "UseLog",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: User,
                key: "id",
            },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
        },
        userType: {
            type: DataTypes.ENUM("USER", "GUEST", "ADMIN", "UNDEFINE"),
            defaultValue: "UNDEFINE",
            allowNull: false,
        },
        lockerId: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: Locker,
                key: "id",
            },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
        },
        action: {
            type: DataTypes.ENUM("OPEN", "BORROW", "RETURN", "RESET", "UNDEFINE"),
            defaultValue: "UNDEFINE",
            allowNull: false,
        },
        method: {
            type: DataTypes.ENUM("MOBILE_APP", "RFID_CARD", "ADMIN_SYSTEM", "UNDEFINE"),
            defaultValue: "UNDEFINE",
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM("PENDING", "SUCCESS", "FAILED", "UNDEFINE"),
            defaultValue: "PENDING",
            allowNull: false,
        }
    },
    {
        sequelize,
        tableName: "use_logs",
        createdAt: "created_at",
        updatedAt: false,
    }
);

// Thiết lập quan hệ Many-to-Many
User.hasMany(UseLog, { foreignKey: "userId", as: "logs" });
UseLog.belongsTo(User, { foreignKey: "userId", as: "user" });


Locker.hasMany(UseLog, { foreignKey: "lockerId", as: "logs" });
UseLog.belongsTo(Locker, { foreignKey: "lockerId", as: "locker" });

UseLog.belongsTo(Guest, { foreignKey: "userId", as: "guest", constraints: false });



export default UseLog;
