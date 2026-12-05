-- CreateTable
CREATE TABLE "RecruitResponse" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "answers" JSONB NOT NULL,
    "join" TEXT NOT NULL,
    "fullName" TEXT,
    "className" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "sessions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "parentInformed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RecruitResponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RecruitResponse_createdAt_idx" ON "RecruitResponse"("createdAt");

-- CreateIndex
CREATE INDEX "RecruitResponse_className_idx" ON "RecruitResponse"("className");
