import { DataTypes, Model } from "sequelize";
import sequelize from "../config/db.js";


class User extends Model {}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    isBlock: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("ADMIN", "USER"),
      defaultValue: "USER",
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "User",
    tableName: "users",
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);
export default User;

// // Sync the model with the database
// User.sync({ alter: true })
//     .then(() => {
//         console.log("User table created successfully");
//     })
//     .catch((error) => {
//         console.error("Error creating User table:", error);
//     });