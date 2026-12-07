-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "site";

-- CreateTable
CREATE TABLE "site"."settings" (
    "id" SMALLINT NOT NULL DEFAULT 1,
    "maintenance" BOOLEAN NOT NULL DEFAULT false,
    "message" TEXT,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);

-- Only one settings row may exist.
ALTER TABLE "site"."settings" ADD CONSTRAINT "settings_single_row" CHECK ("id" = 1);

-- Start with the site live.
INSERT INTO "site"."settings" ("id", "maintenance") VALUES (1, false) ON CONFLICT DO NOTHING;
