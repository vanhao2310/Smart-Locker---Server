import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db.js";

class Guest extends Model { }

Guest.init(
    {
        guest_id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        fullName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        cardId: {
            type: DataTypes.STRING,
            allowNull: true,
            references: {
                model: 'rfid_cards',
                key: "cardId",
            },
            onUpdate: "CASCADE",
            onDelete: "SET NULL",
        },
        hashData: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM("PENDING", "ACTIVE"),
            defaultValue: "PENDING",
            allowNull: false,
        },
        isDelete: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: "Guest",
        tableName: "guests",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
);

// Define associations: Moved to app.js to avoid circular dependency

export default Guest;

