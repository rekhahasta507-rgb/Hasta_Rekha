// Creates or migrates the Hasta Rekha tables on Neon. Run: node --env-file=.env.local scripts/init-db.mjs
// Uses a custom fetch that resolves DNS via 8.8.8.8 because the local
// router DNS refuses *.neon.tech lookups.
import { Resolver, lookup as dnsLookup } from "node:dns";
import { Agent, fetch as undiciFetch } from "undici";
import { neon, neonConfig } from "@neondatabase/serverless";

const resolver = new Resolver();
resolver.setServers(["8.8.8.8", "1.1.1.1"]);

function publicLookup(hostname, options, callback) {
  resolver.resolve4(hostname, (err, addresses) => {
    if (err || !addresses || addresses.length === 0) {
      return dnsLookup(hostname, options, callback);
    }
    if (options?.all) {
      callback(null, addresses.map((a) => ({ address: a, family: 4 })));
    } else {
      callback(null, addresses[0], 4);
    }
  });
}

const agent = new Agent({ connect: { lookup: publicLookup } });
neonConfig.fetchFunction = (input, init) => undiciFetch(input, { ...init, dispatcher: agent });

const sql = neon(process.env.DATABASE_URL);

await sql`
  DO $$ BEGIN
    CREATE TYPE booking_status AS ENUM ('pending','awaiting_verification','confirmed','completed','missed','cancelled','expired');
  EXCEPTION WHEN duplicate_object THEN NULL;
  END $$;
`;

await sql`
  ALTER TYPE booking_status ADD VALUE IF NOT EXISTS 'awaiting_verification' AFTER 'pending'
`;

await sql`
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    public_id TEXT NOT NULL UNIQUE,
    user_id TEXT NOT NULL,
    slot_date DATE NOT NULL,
    slot_time TEXT NOT NULL,
    status booking_status NOT NULL DEFAULT 'pending',
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    birth_date TEXT NOT NULL,
    birth_time TEXT NOT NULL,
    birth_place TEXT NOT NULL,
    question TEXT NOT NULL DEFAULT '',
    amount_paise INTEGER NOT NULL DEFAULT 900,
    utr TEXT UNIQUE,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    expires_at TIMESTAMPTZ,
    owner_notified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`;

await sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS public_id TEXT`;
await sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS owner_notified_at TIMESTAMPTZ`;
await sql`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS utr TEXT`;
await sql`
  DO $$ BEGIN
    ALTER TABLE bookings ALTER COLUMN user_id DROP DEFAULT;
  EXCEPTION WHEN others THEN NULL;
  END $$;
`;
await sql`
  DO $$ BEGIN
    ALTER TABLE bookings ALTER COLUMN public_id SET NOT NULL;
  EXCEPTION WHEN others THEN NULL;
  END $$;
`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS bookings_public_id_idx ON bookings (public_id)`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS bookings_utr_unique_idx ON bookings (utr) WHERE utr IS NOT NULL`;
await sql`
  UPDATE bookings
  SET public_id = 'HR-' || upper(substr(md5(id || clock_timestamp()::text), 1, 6))
  WHERE public_id IS NULL
`;

// Expire stale pending bookings before adding active/open unique indexes
await sql`UPDATE bookings SET status = 'expired' WHERE status = 'pending' AND expires_at < now()`;

await sql`DROP INDEX IF EXISTS bookings_active_slot_idx`;
await sql`
  CREATE UNIQUE INDEX IF NOT EXISTS bookings_active_slot_idx
  ON bookings (slot_date, slot_time)
  WHERE status IN ('pending','awaiting_verification','confirmed')
`;

await sql`
  CREATE UNIQUE INDEX IF NOT EXISTS bookings_user_open_pending_idx
  ON bookings (user_id)
  WHERE status = 'pending'
`;

await sql`
  CREATE TABLE IF NOT EXISTS blocked_slots (
    id TEXT PRIMARY KEY,
    slot_date DATE NOT NULL,
    slot_time TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`;

await sql`
  CREATE TABLE IF NOT EXISTS users (
    clerk_id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`;

await sql`
  CREATE TABLE IF NOT EXISTS webhook_events (
    id TEXT PRIMARY KEY,
    provider_event_id TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`;

console.log("Database tables ready.");
