const { Client } = require("pg");

async function main() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  await client.connect();

  const result = await client.query(`
    SELECT
      current_user,
      current_database(),
      has_table_privilege(current_user, 'public.users', 'SELECT') AS can_select
  `);

  console.log(result.rows[0]);
  await client.end();
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
