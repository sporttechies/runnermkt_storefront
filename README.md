# RunnerMKT store (public shop, port 3100)

Browse products, filter and search, view sellers, and create a customer account with delivery addresses.
The cart and checkout arrive in the next update.

## Run it (PowerShell)

```powershell
pnpm install
Copy-Item .env.example .env.local
pnpm dev
```

Open http://localhost:3100. The API must be running on `NEXT_PUBLIC_API_URL` (default http://localhost:4100).

In the **server** `.env`, make sure these include the store address:

```
STORE_URL=http://localhost:3100
CORS_ORIGIN=http://localhost:3100,http://localhost:3101,http://localhost:3102
```

Then run `pnpm migrate` in the server folder (adds migration 004, customers and addresses).

Products appear only when they are published, the seller is approved, and at least one option is active.
