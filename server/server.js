import connectDB from "./config/db.js"; // loads the environment variables
import app from "./app.js";
import http from "http";
import { ENV } from "./config/env.js";
import { initSocket } from "./sockets/socketManager.js";
import { setIO } from "./utils/socketInstance.js";
import mongoose from "mongoose";
import { redis } from "./config/redis.js";

const server = http.createServer(app);

// Attach Socket.io to the same HTTP server instance
// "io" is the returned in case REST controllers ever need to emit events directly from controllers

// COMMENT - To trigger the docker-publish.yml for docker image //

export const io = initSocket(server);
setIO(io);

const PORT = ENV.PORT || 8000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

// Graceful shutdown: Kubernetes sends SIGTERM before stopping a pod. Stop taking
// new connections, close sockets, then close MongoDB and Redis. If anything hangs,
// force-exit just before the default 30 s termination grace period ends.
let shuttingDown = false;
const shutdown = async (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[shutdown] ${signal} received, closing...`);

  const forceTimer = setTimeout(() => {
    console.error("[shutdown] timed out, forcing exit");
    process.exit(1);
  }, 25000);
  forceTimer.unref();

  try {
    await new Promise((resolve) => io.close(resolve)); // also closes the HTTP server
    await mongoose.connection.close();
    await redis.quit();
    console.log("[shutdown] clean exit");
    process.exit(0);
  } catch (err) {
    console.error("[shutdown] error:", err.message);
    process.exit(1);
  }
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
