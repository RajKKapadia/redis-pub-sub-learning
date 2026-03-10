import { NextResponse } from "next/server";

import { getRedisPublisher, REDIS_CHANNEL } from "@/lib/redis";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { message?: string };
    const message = body.message?.trim();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 },
      );
    }

    const publisher = await getRedisPublisher();
    const deliveredTo = await publisher.publish(REDIS_CHANNEL, message);

    return NextResponse.json({
      channel: REDIS_CHANNEL,
      message,
      deliveredTo,
      publishedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Publish route error:", error);
    return NextResponse.json(
      { error: "Failed to publish message." },
      { status: 500 },
    );
  }
}

