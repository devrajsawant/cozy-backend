
import sequelize from "../config/db.js";
import { User, Role } from "./models/index.js";

const testDatabase = async () => {
  try {
    await sequelize.authenticate();

    console.log("Database connection successful!");

    const userCount = await User.count();
    const roleCount = await Role.count();

    console.log("Users table accessible:", userCount);
    console.log("Roles table accessible:", roleCount);

    console.log(
      "User-Role association:",
      User.associations.role ? "Working" : "Missing"
    );

    console.log(
      "Role-Users association:",
      Role.associations.users ? "Working" : "Missing"
    );
  } catch (error) {
    console.error("Database test failed:", error);
  } finally {
    await sequelize.close();
  }
};

testDatabase();
