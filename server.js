import env from "./src/config/env.js";
import app from "./src/app.js";
import sequelize from "./src/config/db.js";

const PORT = env.PORT;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log("PostgreSQL connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
  }
};

startServer();
