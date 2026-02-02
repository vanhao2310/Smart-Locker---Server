import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db.js";
import User from "./userModel.js";

class Card extends Model { }

Card.init(
    {
        cardId: {
            type: DataTypes.STRING,
            primaryKey: true,
            autoIncrement: false,
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            // Removed strict foreign key references to allow polymorphic behavior (User or Guest)
        },
        isueDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        expiryDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
            defaultValue: "ACTIVE",
            allowNull: false,
        },
        cardType: {
            type: DataTypes.ENUM("USER", "GUEST"),
            defaultValue: "GUEST",
            allowNull: false,
        },
        isLocked: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: "Card",
        tableName: "rfid_cards",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
)
//define associations
Card.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
    constraints: false // Disable constraints for polymorphic behavior
});

// Card-Guest association moved to app.js to avoid circular dependency

// (Tuỳ chọn) nếu cần, tạo quan hệ ngược
User.hasOne(Card, {
    foreignKey: "userId",
    as: "card",
    constraints: false
});

export default Card;