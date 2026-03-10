import { createRedisSubscriber, REDIS_CHANNEL } from "@/lib/redis";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const encoder = new TextEncoder();
  let isClosed = false;

  const subscriber = await createRedisSubscriber();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: object) => {
        if (isClosed) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };

      const close = async () => {
        if (isClosed) return;
        isClosed = true;
        try {
          await subscriber.unsubscribe(REDIS_CHANNEL);
        } catch {
          // no-op
        }
        await subscriber.quit();
        controller.close();
      };

      request.signal.addEventListener("abort", () => {
        void close();
      });

      send({
        type: "status",
        message: `Subscribed to "${REDIS_CHANNEL}"`,
        at: new Date().toISOString(),
      });

      await subscriber.subscribe(REDIS_CHANNEL, (message) => {
        send({
          type: "message",
          channel: REDIS_CHANNEL,
          message,
          at: new Date().toISOString(),
        });
      });
    },
    async cancel() {
      if (!isClosed) {
        isClosed = true;
        try {
          await subscriber.unsubscribe(REDIS_CHANNEL);
        } catch {
          // no-op
        }
        await subscriber.quit();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

