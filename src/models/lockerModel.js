import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db.js";
import User from "./userModel.js";

class Locker extends Model {}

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
            references: {
                model: User,
                key: "id",
            },
            allowNull: true,
            defaultValue: null,
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL'
        },
        is_active:{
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

User.hasOne(Locker, {
  foreignKey: 'user_use',
  as: 'locker'
});

Locker.belongsTo(User, {
  foreignKey: 'user_use',
  as: 'user'
});

export default Locker;