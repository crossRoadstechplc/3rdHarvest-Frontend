-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "enterprise";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "registry";

-- CreateEnum
CREATE TYPE "registry"."participant_status" AS ENUM ('registered', 'grouped', 'withdrawn');

-- CreateEnum
CREATE TYPE "enterprise"."enterprise_status" AS ENUM ('forming', 'formed', 'operational', 'inactive');

-- CreateEnum
CREATE TYPE "enterprise"."member_role" AS ENUM ('coordinator', 'lead_technician', 'technician');

-- CreateEnum
CREATE TYPE "enterprise"."unit_status" AS ENUM ('pending', 'installed', 'operational', 'faulty', 'decommissioned');

-- CreateTable
CREATE TABLE "registry"."weredas" (
    "id" SMALLINT NOT NULL,
    "name" TEXT NOT NULL,
    "zone" TEXT,
    "region" TEXT,

    CONSTRAINT "weredas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registry"."participants" (
    "id" SERIAL NOT NULL,
    "participant_code" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "father_name" TEXT NOT NULL,
    "grandfather_name" TEXT,
    "fayda_id" TEXT,
    "phone" TEXT,
    "household_size" SMALLINT,
    "date_of_birth" DATE,
    "wereda_id" SMALLINT NOT NULL,
    "kebele" TEXT,
    "status" "registry"."participant_status" NOT NULL DEFAULT 'registered',
    "registered_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "participants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enterprise"."enterprises" (
    "id" SERIAL NOT NULL,
    "enterprise_code" TEXT NOT NULL,
    "name" TEXT,
    "wereda_id" SMALLINT NOT NULL,
    "kebele" TEXT,
    "status" "enterprise"."enterprise_status" NOT NULL DEFAULT 'forming',
    "formed_at" DATE,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "enterprises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enterprise"."members" (
    "enterprise_id" INTEGER NOT NULL,
    "participant_id" INTEGER NOT NULL,
    "role" "enterprise"."member_role" NOT NULL,
    "joined_at" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "members_pkey" PRIMARY KEY ("enterprise_id","role")
);

-- CreateTable
CREATE TABLE "enterprise"."bloom_units" (
    "id" SERIAL NOT NULL,
    "unit_code" TEXT NOT NULL,
    "enterprise_id" INTEGER NOT NULL,
    "site_name" TEXT,
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "status" "enterprise"."unit_status" NOT NULL DEFAULT 'pending',
    "installed_at" DATE,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bloom_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "enterprise"."coffee_production" (
    "enterprise_id" INTEGER NOT NULL,
    "year" SMALLINT NOT NULL,
    "quantity_kg" DECIMAL(10,2) NOT NULL,
    "recorded_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,

    CONSTRAINT "coffee_production_pkey" PRIMARY KEY ("enterprise_id","year")
);

-- CreateIndex
CREATE UNIQUE INDEX "weredas_name_key" ON "registry"."weredas"("name");

-- CreateIndex
CREATE UNIQUE INDEX "participants_participant_code_key" ON "registry"."participants"("participant_code");

-- CreateIndex
CREATE UNIQUE INDEX "participants_fayda_id_key" ON "registry"."participants"("fayda_id");

-- CreateIndex
CREATE INDEX "participants_wereda_id_idx" ON "registry"."participants"("wereda_id");

-- CreateIndex
CREATE INDEX "participants_status_idx" ON "registry"."participants"("status");

-- CreateIndex
CREATE UNIQUE INDEX "enterprises_enterprise_code_key" ON "enterprise"."enterprises"("enterprise_code");

-- CreateIndex
CREATE INDEX "enterprises_wereda_id_idx" ON "enterprise"."enterprises"("wereda_id");

-- CreateIndex
CREATE UNIQUE INDEX "members_participant_id_key" ON "enterprise"."members"("participant_id");

-- CreateIndex
CREATE UNIQUE INDEX "bloom_units_unit_code_key" ON "enterprise"."bloom_units"("unit_code");

-- CreateIndex
CREATE UNIQUE INDEX "bloom_units_enterprise_id_key" ON "enterprise"."bloom_units"("enterprise_id");

-- AddForeignKey
ALTER TABLE "registry"."participants" ADD CONSTRAINT "participants_wereda_id_fkey" FOREIGN KEY ("wereda_id") REFERENCES "registry"."weredas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enterprise"."enterprises" ADD CONSTRAINT "enterprises_wereda_id_fkey" FOREIGN KEY ("wereda_id") REFERENCES "registry"."weredas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enterprise"."members" ADD CONSTRAINT "members_enterprise_id_fkey" FOREIGN KEY ("enterprise_id") REFERENCES "enterprise"."enterprises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enterprise"."members" ADD CONSTRAINT "members_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "registry"."participants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enterprise"."bloom_units" ADD CONSTRAINT "bloom_units_enterprise_id_fkey" FOREIGN KEY ("enterprise_id") REFERENCES "enterprise"."enterprises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "enterprise"."coffee_production" ADD CONSTRAINT "coffee_production_enterprise_id_fkey" FOREIGN KEY ("enterprise_id") REFERENCES "enterprise"."enterprises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- =============================================================================
-- Hand-written additions (Prisma can't model these)
-- =============================================================================

-- Seed lookup: the two programme weredas
INSERT INTO "registry"."weredas" ("id", "name") VALUES (1, 'Tello'), (2, 'Anderacha');

-- Format / range checks
ALTER TABLE "registry"."participants"
    ADD CONSTRAINT "participants_fayda_id_format"   CHECK ("fayda_id" ~ '^[0-9]{12}$'),
    ADD CONSTRAINT "participants_phone_format"      CHECK ("phone" ~ '^\+251[79][0-9]{8}$'),
    ADD CONSTRAINT "participants_household_size_range" CHECK ("household_size" BETWEEN 1 AND 30);

ALTER TABLE "enterprise"."bloom_units"
    ADD CONSTRAINT "bloom_units_latitude_range"  CHECK ("latitude"  BETWEEN -90  AND 90),
    ADD CONSTRAINT "bloom_units_longitude_range" CHECK ("longitude" BETWEEN -180 AND 180),
    -- once a unit is no longer pending, its location and install date must be recorded
    ADD CONSTRAINT "bloom_units_installed_has_location" CHECK (
        "status" = 'pending'
        OR ("latitude" IS NOT NULL AND "longitude" IS NOT NULL AND "installed_at" IS NOT NULL)
    );

ALTER TABLE "enterprise"."coffee_production"
    ADD CONSTRAINT "coffee_production_year_range"   CHECK ("year" BETWEEN 2020 AND 2100),
    ADD CONSTRAINT "coffee_production_quantity_nonneg" CHECK ("quantity_kg" >= 0);

-- Rule: a member must come from the same wereda as her enterprise
CREATE FUNCTION "enterprise"."check_member_wereda"() RETURNS trigger AS $$
BEGIN
    IF (SELECT wereda_id FROM registry.participants WHERE id = NEW.participant_id)
       IS DISTINCT FROM
       (SELECT wereda_id FROM enterprise.enterprises WHERE id = NEW.enterprise_id) THEN
        RAISE EXCEPTION 'Participant % is not in the same wereda as enterprise %',
            NEW.participant_id, NEW.enterprise_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "members_wereda_check"
    BEFORE INSERT OR UPDATE ON "enterprise"."members"
    FOR EACH ROW EXECUTE FUNCTION "enterprise"."check_member_wereda"();

-- Team record view: one row per enterprise with all required items
CREATE VIEW "enterprise"."team_records" AS
SELECT
    e.id                                                AS enterprise_id,
    e.enterprise_code,
    w.name                                              AS wereda,
    e.kebele,
    e.status                                            AS enterprise_status,
    jsonb_agg(
        jsonb_build_object(
            'role',            m.role,
            'participant',     p.participant_code,
            'name',            concat_ws(' ', p.first_name, p.father_name, p.grandfather_name),
            'fayda_id',        p.fayda_id,
            'phone',           p.phone,
            'household_size',  p.household_size
        ) ORDER BY m.role
    ) FILTER (WHERE m.participant_id IS NOT NULL)       AS members,
    count(m.participant_id)                             AS member_count,
    u.unit_code,
    u.status                                            AS unit_status,
    u.site_name,
    u.latitude,
    u.longitude,
    u.installed_at,
    (SELECT cp.quantity_kg FROM enterprise.coffee_production cp
      WHERE cp.enterprise_id = e.id ORDER BY cp.year DESC LIMIT 1) AS latest_coffee_kg_per_year
FROM enterprise.enterprises e
JOIN registry.weredas w            ON w.id = e.wereda_id
LEFT JOIN enterprise.members m     ON m.enterprise_id = e.id
LEFT JOIN registry.participants p  ON p.id = m.participant_id
LEFT JOIN enterprise.bloom_units u ON u.enterprise_id = e.id
GROUP BY e.id, w.name, u.id;
