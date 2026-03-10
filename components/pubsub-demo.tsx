"use client";

import { FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

type FeedItem = {
  id: string;
  type: "status" | "message";
  text: string;
  at: string;
};

export function PubSubDemo() {
  const [status, setStatus] = useState<"connecting" | "connected" | "offline">(
    "connecting",
  );
  const [message, setMessage] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [feed, setFeed] = useState<FeedItem[]>([]);

  useEffect(() => {
    const events = new EventSource("/api/pubsub/events");

    events.onopen = () => {
      setStatus("connected");
    };

    events.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as {
          type?: "status" | "message";
          message?: string;
          at?: string;
        };

        const text = payload.message;
        if (!text) return;

        setFeed((current) => [
          {
            id: crypto.randomUUID(),
            type: payload.type ?? "message",
            text,
            at: payload.at ?? new Date().toISOString(),
          },
          ...current,
        ]);
      } catch {
        // no-op
      }
    };

    events.onerror = () => {
      setStatus("offline");
    };

    return () => {
      events.close();
    };
  }, []);

  const publish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;

    setIsPublishing(true);
    try {
      const response = await fetch("/api/pubsub/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: trimmed }),
      });

      if (!response.ok) {
        throw new Error("Failed to publish message.");
      }

      setMessage("");
    } catch (error) {
      console.error(error);
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-4xl flex-col gap-6 p-6">
      <section className="rounded-xl border bg-card p-5">
        <h1 className="text-2xl font-semibold">Redis Pub/Sub Visual Demo</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page is acting like a subscriber through Server-Sent Events.
          Publish a message below and watch it appear in real time.
        </p>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium">Connection</h2>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              status === "connected"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                : status === "connecting"
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                  : "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
            }`}
          >
            {status}
          </span>
        </div>

        <form onSubmit={publish} className="flex flex-col gap-3 sm:flex-row">
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Type a message for channel learning:chat"
            className="flex-1 rounded-md border bg-background px-3 py-2 text-sm"
          />
          <Button type="submit" disabled={isPublishing || !message.trim()}>
            {isPublishing ? "Publishing..." : "Publish"}
          </Button>
        </form>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <h2 className="mb-3 text-lg font-medium">Live Messages</h2>
        <div className="max-h-96 space-y-2 overflow-y-auto">
          {feed.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No events yet. Publish your first message.
            </p>
          ) : (
            feed.map((item) => (
              <div key={item.id} className="rounded-md border px-3 py-2">
                <p className="text-sm">{item.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.type} • {new Date(item.at).toLocaleTimeString()}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
