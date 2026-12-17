
import "dotenv/config";
import app from "./app.js";
import { verifyDatabaseConnection } from "./config/db.js";

const port = process.env.PORT || 5001;

const startServer = async () => {
  const isConnected = await verifyDatabaseConnection();

  if (!isConnected) {
    console.error("Database connection failed. Server startup aborted.");
    process.exit(1);
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
  });
};

startServer();
