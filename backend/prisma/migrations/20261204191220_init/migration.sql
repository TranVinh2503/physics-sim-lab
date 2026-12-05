-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'TEACHER', 'REVIEWER');

-- CreateEnum
CREATE TYPE "Phase" AS ENUM ('PRE', 'POST', 'DELAYED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'TEACHER',
    "subject" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Classroom" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "grade" INTEGER NOT NULL DEFAULT 10,
    "teacherId" TEXT NOT NULL,
    "openPre" BOOLEAN NOT NULL DEFAULT false,
    "openLearn" BOOLEAN NOT NULL DEFAULT false,
    "openPost" BOOLEAN NOT NULL DEFAULT false,
    "openDelayed" BOOLEAN NOT NULL DEFAULT false,
    "formPre" TEXT NOT NULL DEFAULT 'A',
    "formPost" TEXT NOT NULL DEFAULT 'B',
    "formDelayed" TEXT NOT NULL DEFAULT 'A',
    "poeSims" TEXT[] DEFAULT ARRAY['free-fall', 'projectile', 'inertia', 'friction']::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Classroom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Student" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "classroomId" TEXT NOT NULL,
    "consent" BOOLEAN NOT NULL DEFAULT false,
    "consentAt" TIMESTAMP(3),
    "lastSeenAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Event" (
    "id" BIGSERIAL NOT NULL,
    "studentId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "simId" TEXT,
    "lang" TEXT,
    "data" JSONB,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TestAttempt" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "phase" "Phase" NOT NULL,
    "form" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "physicsScore" INTEGER NOT NULL,
    "physicsTotal" INTEGER NOT NULL,
    "englishScore" INTEGER NOT NULL,
    "englishTotal" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TestAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoeResponse" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "simId" TEXT NOT NULL,
    "predictChoice" INTEGER NOT NULL,
    "predictConfidence" INTEGER NOT NULL,
    "predictReason" TEXT,
    "postChoice" INTEGER NOT NULL,
    "postConfidence" INTEGER NOT NULL,
    "explanation" TEXT NOT NULL,
    "transferChoice" INTEGER,
    "correctBefore" BOOLEAN NOT NULL,
    "correctAfter" BOOLEAN NOT NULL,
    "transferCorrect" BOOLEAN,
    "observeRuns" INTEGER NOT NULL DEFAULT 0,
    "observeSeconds" INTEGER NOT NULL DEFAULT 0,
    "lang" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoeResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SurveyResponse" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "surveyId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SurveyResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizAttempt" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "simId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "answers" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuizAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExpertReview" (
    "id" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "scores" JSONB NOT NULL,
    "notes" JSONB NOT NULL,
    "comment" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExpertReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Student_code_key" ON "Student"("code");

-- CreateIndex
CREATE INDEX "Event_studentId_at_idx" ON "Event"("studentId", "at");

-- CreateIndex
CREATE INDEX "Event_type_idx" ON "Event"("type");

-- CreateIndex
CREATE INDEX "Event_simId_idx" ON "Event"("simId");

-- CreateIndex
CREATE UNIQUE INDEX "TestAttempt_studentId_phase_key" ON "TestAttempt"("studentId", "phase");

-- CreateIndex
CREATE UNIQUE INDEX "PoeResponse_studentId_simId_key" ON "PoeResponse"("studentId", "simId");

-- CreateIndex
CREATE UNIQUE INDEX "SurveyResponse_studentId_surveyId_key" ON "SurveyResponse"("studentId", "surveyId");

-- CreateIndex
CREATE INDEX "QuizAttempt_studentId_simId_idx" ON "QuizAttempt"("studentId", "simId");

-- CreateIndex
CREATE UNIQUE INDEX "ExpertReview_reviewerId_target_key" ON "ExpertReview"("reviewerId", "target");

-- AddForeignKey
ALTER TABLE "Classroom" ADD CONSTRAINT "Classroom_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Student" ADD CONSTRAINT "Student_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "Classroom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TestAttempt" ADD CONSTRAINT "TestAttempt_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoeResponse" ADD CONSTRAINT "PoeResponse_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SurveyResponse" ADD CONSTRAINT "SurveyResponse_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExpertReview" ADD CONSTRAINT "ExpertReview_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
