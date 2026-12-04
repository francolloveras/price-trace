![Price Trace demo](public/demo.png)

# Price Trace

Price Trace is a product catalog and price history viewer. It obtains product information and prices from Compra Gamer
and shows the changes recorded for each product over time.

## Stack

- **Framework:** Next.js 16 with the App Router
- **UI:** React 19, Tailwind CSS 4 and Lucide icons
- **Language:** TypeScript
- **Database:** Prisma ORM with SQLite locally or Turso
- **Package manager:** Bun
- **Linting:** ESLint

## Features

- Browse and search the product catalog.
- Filter products by subcategory, brand and price range.
- View product details, characteristics, included items and image galleries.
- Compare current and previous prices.
- View a product's saved price history as a timeline and chart.
- Cache product data locally during development.
- Record a new price only when it differs from the latest saved value.

> Price Trace is an independent informational project. It does not sell products or process purchases.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) 1.3 or newer
- Node.js compatible with the project's Next.js version

### Installation

1. Install dependencies:

   ```bash
   bun install
   ```

2. Generate the Prisma Client and prepare the local SQLite database:

   ```bash
   bun run db:generate
   bun run db:migrate:dev --name init
   ```

3. Start the development server:

   ```bash
   bun run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

By default, the application uses `prisma/dev.db`. No environment variables are required for local SQLite development.

## Database Configuration

To use Turso instead of the local SQLite file, copy `.env.example` to `.env` and set:

```dotenv
TURSO_DATABASE_URL="libsql://your-database.turso.io"
TURSO_AUTH_TOKEN="your-turso-auth-token"
```

For Turso, Prisma's SQLite migrations are not applied directly to the remote database. Generate the SQL migration from
the schema and apply it with the Turso CLI:

```bash
bunx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > prisma/migrations/0001_price_track/migration.sql
turso db shell your-database-name < prisma/migrations/0001_price_track/migration.sql
```

The `PriceTrack` model stores the product ID, price and recording date. The first visit to a product detail page creates
a reference price; later visits add an entry only when the price changes.

## Available Scripts

```bash
bun run dev             # Start the development server
bun run build           # Create a production build
bun run start           # Start the production server
bun run lint            # Run ESLint
bun run db:generate     # Generate the Prisma Client
bun run db:migrate:dev  # Create or apply local Prisma migrations
```
