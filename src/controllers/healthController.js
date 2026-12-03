
const mongoose = require("mongoose");

const healthCheck = (req, res) => {
  const uptimeSeconds = Math.floor(process.uptime());
  const days = Math.floor(uptimeSeconds / 86400);
  const hours = Math.floor((uptimeSeconds % 86400) / 3600);

  const memory = process.memoryUsage();
  const memoryUsage = Math.round(
    (memory.heapUsed / memory.heapTotal) * 100
  );

  res.status(200).json({
    success: true,
    message: "API is healthy",
    data: {
      status: "OK",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      uptime: `${days} days ${hours} hours`,
      database: mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected",
      memoryUsage: `${memoryUsage}%`
    }
  });
};

module.exports = { healthCheck };
