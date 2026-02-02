import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db.js";
import User from "./userModel.js";

class RegisterCard extends Model { }

RegisterCard.init(
    {
        request_id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: User,
                key: "id",
            },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
        },
        process_status: {
            type: DataTypes.ENUM("REQUEST", "PENDING", "SUCCESS", "FAILED"),
            defaultValue: "REQUEST",
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: "RegisterCard",
        tableName: "register_card",
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
);

// Define associations
RegisterCard.belongsTo(User, {
    foreignKey: "user_id",
    as: "user",
});

export default RegisterCard;

