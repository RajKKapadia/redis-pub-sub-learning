import { createClient } from "redis";

const REDIS_URL = process.env.REDIS_URL ?? "redis://127.0.0.1:6379";
const CHANNEL = process.env.REDIS_CHANNEL ?? "learning:chat";
const MESSAGE = process.argv.slice(2).join(" ") || "hello from publisher";

const publisher = createClient({ url: REDIS_URL });

publisher.on("error", (error) => {
  console.error("Publisher Redis error:", error);
});

await publisher.connect();
const receivers = await publisher.publish(CHANNEL, MESSAGE);
console.log(`Published to "${CHANNEL}": ${MESSAGE}`);
console.log(`Delivered to ${receivers} subscriber(s).`);
await publisher.quit();

