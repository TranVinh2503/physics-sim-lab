-- AlterTable
ALTER TABLE "Classroom" ALTER COLUMN "poeSims" SET DEFAULT ARRAY['free-fall', 'projectile', 'inertia', 'friction', 'energy']::TEXT[];
