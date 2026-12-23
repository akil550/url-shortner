# Shortly — URL Shortener

Greenfield URL shortener MVP built with Next.js, TypeScript, Prisma, and PostgreSQL.

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Create the schema: `npm run db:push`
4. Start the app: `npm run dev`
5. Open `http://localhost:3000`.

The app supports anonymous link creation. The returned management token is required for stats and deletion and is shown only once. Set `REDIS_URL` for a shared Redis-backed limiter; without it, local development uses an in-memory fallback.

## API examples

```bash
curl -X POST http://localhost:3000/api/v1/links \
  -H 'content-type: application/json' \
  -d '{"url":"https://example.com/article","expiry":"7d"}'

curl http://localhost:3000/api/v1/links/CODE/stats \
  -H 'authorization: Bearer MANAGEMENT_TOKEN'

curl -X DELETE http://localhost:3000/api/v1/links/CODE \
  -H 'authorization: Bearer MANAGEMENT_TOKEN'
```

## Production checklist

- Use managed PostgreSQL with backups.
- Implement Redis-backed rate limiting for multi-instance deployments.
- Set `NEXT_PUBLIC_APP_URL` to the public origin.
- Add a reverse proxy/WAF and abuse reporting before broad public launch.
- Configure structured logs, error tracking, health checks, and alerting.
