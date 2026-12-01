require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`PulseWorks API listening on port ${PORT}`));
  } catch (error) {
    console.error("Failed to start PulseWorks API:", error.message);
    process.exit(1);
  }
}

startServer();
