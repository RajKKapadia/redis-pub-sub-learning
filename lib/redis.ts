import { createClient, type RedisClientType } from "redis";

const REDIS_URL = process.env.REDIS_URL ?? "redis://127.0.0.1:6379";

declare global {
  var redisPublisher: RedisClientType | undefined;
}

export const REDIS_CHANNEL = process.env.REDIS_CHANNEL ?? "Learning:Chat";

export async function getRedisPublisher() {
  if (!global.redisPublisher) {
    global.redisPublisher = createClient({ url: REDIS_URL });
    global.redisPublisher.on("error", (error) => {
      console.error("Redis publisher error:", error);
    });
  }

  if (!global.redisPublisher.isOpen) {
    await global.redisPublisher.connect();
  }

  return global.redisPublisher;
}

export async function createRedisSubscriber() {
  const subscriber = createClient({ url: REDIS_URL });
  subscriber.on("error", (error) => {
    console.error("Redis subscriber error:", error);
  });
  await subscriber.connect();
  return subscriber;
}

