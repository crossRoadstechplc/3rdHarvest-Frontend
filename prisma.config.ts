// Prisma CLI config (migrations, generate).
// Env comes from .env.local (written by `neon deploy` / `neon env pull`), then .env.
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Migrations must use the DIRECT (unpooled) connection, not the -pooler one.
    url: process.env["DATABASE_URL_UNPOOLED"],
  },
});
