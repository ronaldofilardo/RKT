-- CreateEnum
CREATE TYPE "LinkInitiator" AS ENUM ('COACH', 'ATHLETE', 'GUARDIAN');

-- AlterTable
ALTER TABLE "coach_athlete_links" ADD COLUMN "initiatedBy" "LinkInitiator" NOT NULL DEFAULT 'COACH';
