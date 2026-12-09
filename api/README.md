# API

The Express and MongoDB side of the storefront. Node 22, TypeScript, Mongoose, Zod, a Redis
read-through cache in front of the catalogue, and JWT auth.

## Run it

```bash
npm install
cp ../.env.example .env        # set JWT_SECRET to something at least 16 characters
npm run seed                   # writes the 500-product demo catalogue
npm run dev                    # http://localhost:4000
```

`MONGO_URI` defaults to `mongodb://localhost:27017/storefront`. With no `REDIS_URL` the API uses
an in-process cache with the same interface, so MongoDB is the only thing it needs.

```bash
npm test        # 41 tests, against a MongoDB started in memory
npm run build   # tsc to dist/
```

## Endpoints

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | – | database and cache status |
| POST | `/api/auth/register` | – | email, password (8+ characters), name |
| POST | `/api/auth/login` | – | returns a bearer token |
| GET | `/api/auth/me` | bearer | the signed-in user |
| GET | `/api/products` | – | `q`, `category`, `brand`, `minPrice`, `maxPrice`, `sort` (`newest`, `price_asc`, `price_desc`, `rating`, `name`), `page`, `limit` |
| GET | `/api/products/categories` | – | distinct categories |
| GET | `/api/products/:slug` | – | one product |
| POST | `/api/products` | admin | create |
| PATCH | `/api/products/:slug` | admin | update |
| DELETE | `/api/products/:slug` | admin | delete |
| POST | `/api/orders` | bearer | prices come from the catalogue, stock decrements atomically |
| GET | `/api/orders/mine` | bearer | the caller's orders |
| GET | `/api/orders/:id` | bearer | one order, owner or admin only |
| PATCH | `/api/orders/:id/status` | admin | `pending`, `paid`, `shipped`, `cancelled` |

Every response that reads the catalogue carries `X-Cache: hit` or `X-Cache: miss`. Writes drop the
whole `products:` key prefix, which is coarse but impossible to get subtly wrong.

## Layout

```
src/
  app.ts               app factory, dependency-injected cache
  index.ts             process entry point, graceful shutdown
  cache.ts             Cache interface, Redis and in-memory implementations
  config.ts            env parsing, fails fast on a missing JWT secret
  db.ts                mongoose connection helpers
  middleware/          JWT and role middleware, error handling
  models/              Product, User, Order schemas and indexes
  routes/              auth, products, orders
  scripts/seed.ts      deterministic seed: hand-written base items and their options
tests/                 request-level tests against an in-memory MongoDB
```

## Seed

`src/scripts/seed.ts` builds the catalogue from a hand-written list of base items and each item's
size and finish options, in a fixed order, so the same run always writes the same rows. That keeps
screenshots, load tests and bug reports reproducible.

```bash
npm run seed                 # 500 products
npm run seed -- --count=50   # smaller catalogue for a quick run
npm run seed -- --reset      # drop the collection first
```
