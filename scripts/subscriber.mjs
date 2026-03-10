import { createClient } from "redis";

const REDIS_URL = process.env.REDIS_URL ?? "redis://127.0.0.1:6379";
const CHANNEL = process.env.REDIS_CHANNEL ?? "learning:chat";

const subscriber = createClient({ url: REDIS_URL });

subscriber.on("error", (error) => {
  console.error("Subscriber Redis error:", error);
});

await subscriber.connect();
console.log(`Connected to ${REDIS_URL}`);
console.log(`Subscribed to channel "${CHANNEL}"...`);

await subscriber.subscribe(CHANNEL, (message) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
});

