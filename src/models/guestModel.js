import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db.js";
import Card from "./rfidCardModel.js";

class Guest extends Model {}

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
                model: Card,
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

// Define associations
Guest.belongsTo(Card, {
    foreignKey: "cardId",
    as: "card",
});

export default Guest;

