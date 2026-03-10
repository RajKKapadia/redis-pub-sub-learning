# Redis Pub/Sub Learning App

Simple Redis Pub/Sub demo with:
- CLI publisher/subscriber scripts
- Next.js home page UI for real-time publish + live feed

## 1) Prerequisites

- Node.js 20+
- `pnpm`
- Docker (for local Redis)

Start Redis:

```bash
docker run --name redis-local -p 6379:6379 -d redis:7
```

If `redis-local` already exists:

```bash
docker start redis-local
```

Install dependencies:

```bash
pnpm install
```

## 2) Run the Browser Demo (Recommended)

```bash
pnpm dev
```

Open `http://localhost:3000`.

What you should see:
- Connection status (`connecting`, `connected`, or `offline`)
- Message input + `Publish` button
- Live events panel updating in real time

## 3) Run the CLI Demo

Terminal 1 (subscriber):

```bash
pnpm pubsub:sub
```

Terminal 2 (publisher):

```bash
pnpm pubsub:pub "hello world"
pnpm pubsub:pub "another message"
```

Subscriber terminal should print both messages with timestamps.

## 4) Environment Variables

- `REDIS_URL` (default: `redis://127.0.0.1:6379`)
- `REDIS_CHANNEL` (default: `learning:chat`)

Examples:

```bash
REDIS_CHANNEL=my-room pnpm pubsub:sub
REDIS_CHANNEL=my-room pnpm pubsub:pub "message for my-room"
REDIS_CHANNEL=my-room pnpm dev
```

## 5) Project Map

- `app/page.tsx`: Home page UI
- `components/pubsub-demo.tsx`: Client UI (publish form + live feed)
- `app/api/pubsub/publish/route.ts`: Publish endpoint
- `app/api/pubsub/events/route.ts`: SSE endpoint for live subscription
- `lib/redis.ts`: Shared Redis client helpers
- `scripts/subscriber.mjs`: CLI subscriber
- `scripts/publisher.mjs`: CLI publisher

## 6) Troubleshooting

Redis not reachable:

```bash
docker ps
docker logs redis-local
```

If port `6379` is busy, run Redis on another port and set `REDIS_URL`:

```bash
docker run --name redis-local-alt -p 6380:6379 -d redis:7
REDIS_URL=redis://127.0.0.1:6380 pnpm dev
```

## 7) Stop / Cleanup

Stop Redis:

```bash
docker stop redis-local
```

Remove Redis container:

```bash
docker rm redis-local
```
