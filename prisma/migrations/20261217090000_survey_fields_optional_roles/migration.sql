-- DropIndex
DROP INDEX "enterprise"."members_participant_id_key";

-- AlterTable
ALTER TABLE "enterprise"."members" DROP CONSTRAINT "members_pkey",
ALTER COLUMN "role" DROP NOT NULL,
ADD CONSTRAINT "members_pkey" PRIMARY KEY ("participant_id");

-- AlterTable
ALTER TABLE "registry"."participants" ADD COLUMN     "age" SMALLINT,
ADD COLUMN     "data_issues" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "education" TEXT,
ADD COLUMN     "energy_source" TEXT,
ADD COLUMN     "household_responsibility" TEXT,
ADD COLUMN     "income_source" TEXT,
ADD COLUMN     "land_size_ha" DECIMAL(6,2),
ADD COLUMN     "marital_status" TEXT,
ADD COLUMN     "phone_as_listed" TEXT,
ADD COLUMN     "population_composition" TEXT,
ADD COLUMN     "relationship_to_head" TEXT,
ADD COLUMN     "settlement" TEXT,
ADD COLUMN     "sex" TEXT,
ADD COLUMN     "source" TEXT;

-- CreateIndex
CREATE INDEX "members_enterprise_id_idx" ON "enterprise"."members"("enterprise_id");

-- CreateIndex
CREATE UNIQUE INDEX "members_enterprise_id_role_key" ON "enterprise"."members"("enterprise_id", "role");

-- Sanity ranges for survey values
ALTER TABLE "registry"."participants"
    ADD CONSTRAINT "participants_age_range"  CHECK ("age" BETWEEN 0 AND 120),
    ADD CONSTRAINT "participants_land_range" CHECK ("land_size_ha" >= 0);

-- The old primary key (enterprise, role) capped a group at 3 women. Roles can
-- now be unassigned, so keep the cap with a trigger instead.
CREATE FUNCTION "enterprise"."check_member_limit"() RETURNS trigger AS $$
BEGIN
    IF (SELECT count(*) FROM enterprise.members
         WHERE enterprise_id = NEW.enterprise_id AND participant_id <> NEW.participant_id) >= 3 THEN
        RAISE EXCEPTION 'Enterprise % already has 3 members', NEW.enterprise_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "members_limit_check"
    BEFORE INSERT OR UPDATE OF enterprise_id ON "enterprise"."members"
    FOR EACH ROW EXECUTE FUNCTION "enterprise"."check_member_limit"();
