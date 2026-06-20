const mongoose = require("mongoose");

const selectionTimeout = () => Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS) || 5000;

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is not defined");
  }

  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: selectionTimeout(),
  });
  console.log(
    `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`
  );
};

const disconnectDB = async () => {
  await mongoose.disconnect();
};

module.exports = { connectDB, disconnectDB };
