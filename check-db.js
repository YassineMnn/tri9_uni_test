
const { Client } = require("./backend/node_modules/pg");
require("./backend/node_modules/dotenv").config();

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing from environment variables.");
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  try {
    await client.connect();

    console.log("\n=== Tri9UNI PostgreSQL Check ===");

    const result = await client.query(`
      SELECT
        current_user AS database_user,
        current_database() AS database_name,
        has_table_privilege(current_user, 'public.users', 'SELECT') AS can_read_users,
        has_table_privilege(current_user, 'public.trips', 'SELECT') AS can_read_trips,
        has_table_privilege(current_user, 'public.bookings', 'SELECT') AS can_read_bookings,
        has_table_privilege(current_user, 'public.users', 'INSERT') AS can_insert_users,
        has_schema_privilege(current_user, 'public', 'CREATE') AS can_create_in_public
    `);

    console.table(result.rows);

    const checks = result.rows[0];

    if (checks.can_create_in_public) {
      console.warn("WARNING: This database user can create objects in the public schema.");
    }

    console.log("PostgreSQL connection check completed.");
  } finally {
    await client.end();
  }
}

main().catch(error => {
  console.error("PostgreSQL check failed:", error.message);
  process.exit(1);
});
