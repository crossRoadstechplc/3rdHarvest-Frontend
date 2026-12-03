-- The Fayda card front carries the 16-digit FAN (the 12-digit FIN is on the back).
-- We store the FAN in participants.fayda_id.
ALTER TABLE "registry"."participants" DROP CONSTRAINT IF EXISTS participants_fayda_id_format;
ALTER TABLE "registry"."participants"
  ADD CONSTRAINT participants_fayda_id_format CHECK (fayda_id IS NULL OR fayda_id ~ '^[0-9]{16}$');
