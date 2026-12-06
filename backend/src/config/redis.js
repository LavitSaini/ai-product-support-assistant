
import IORedis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const redisUrl = process.env.REDIS_URL;

let redisConnection;

if (redisUrl) {
  const parsedUrl = new URL(redisUrl);

  if (parsedUrl.protocol !== "rediss:") {
    throw new Error("Enzonic Redis URL must use rediss://");
  }

  redisConnection = new IORedis(redisUrl, {
    maxRetriesPerRequest: null,

    // Enzonic requires TLS SNI for database routing.
    tls: {
      servername: parsedUrl.hostname,
    },
  });
} else {
  // Local development configuration.
  redisConnection = new IORedis({
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: Number(process.env.REDIS_PORT) || 6379,
    maxRetriesPerRequest: null,
  });
}

redisConnection.on("connect", () => {
  console.log("Redis TCP/TLS connection established.");
});

redisConnection.on("ready", () => {
  console.log("Redis is ready to accept commands.");
});

redisConnection.on("error", (error) => {
  console.error("Redis connection error:", error.message);
});

redisConnection.on("close", () => {
  console.log("Redis connection closed.");
});

export default redisConnection;
