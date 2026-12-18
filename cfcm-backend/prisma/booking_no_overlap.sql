-- Database-level guarantee: two CONFIRMED bookings can never overlap in the same classroom.
-- Paste this into the migration created with:  npx prisma migrate dev --create-only --name booking_no_overlap
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Booking"
  ADD CONSTRAINT booking_no_overlap
  EXCLUDE USING gist ("classroomId" WITH =, tsrange("startAt", "endAt") WITH &&)
  WHERE ("status" = 'CONFIRMED');
