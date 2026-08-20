/*
  Warnings:

  - Added the required column `trackId` to the `Module` table without a default value. This is not possible if the table is not empty.
  - Added the required column `trackId` to the `UserStats` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Track" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Module" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trackId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "weeks" TEXT NOT NULL,
    "hours" INTEGER NOT NULL,
    "prerequisiteModuleId" TEXT,
    CONSTRAINT "Module_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Module_prerequisiteModuleId_fkey" FOREIGN KEY ("prerequisiteModuleId") REFERENCES "Module" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
);
INSERT INTO "new_Module" ("description", "hours", "id", "sortOrder", "title", "weeks") SELECT "description", "hours", "id", "sortOrder", "title", "weeks" FROM "Module";
DROP TABLE "Module";
ALTER TABLE "new_Module" RENAME TO "Module";
CREATE TABLE "new_Topic" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "moduleId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "what" TEXT NOT NULL,
    "why" TEXT NOT NULL,
    "example" TEXT NOT NULL DEFAULT '',
    "demo" TEXT NOT NULL DEFAULT '',
    "practice" TEXT NOT NULL,
    "challenge" TEXT NOT NULL DEFAULT '',
    "reviewHints" TEXT NOT NULL DEFAULT '',
    "needToKnow" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "estimatedMinutes" INTEGER NOT NULL,
    "projectGoal" TEXT,
    "projectRequirements" TEXT,
    "projectSteps" TEXT,
    "projectExpected" TEXT,
    "projectDoneWhen" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    CONSTRAINT "Topic_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Topic" ("estimatedMinutes", "id", "kind", "moduleId", "needToKnow", "objective", "practice", "projectDoneWhen", "projectExpected", "projectGoal", "projectRequirements", "projectSteps", "sortOrder", "status", "title", "what", "why") SELECT "estimatedMinutes", "id", "kind", "moduleId", "needToKnow", "objective", "practice", "projectDoneWhen", "projectExpected", "projectGoal", "projectRequirements", "projectSteps", "sortOrder", "status", "title", "what", "why" FROM "Topic";
DROP TABLE "Topic";
ALTER TABLE "new_Topic" RENAME TO "Topic";
CREATE TABLE "new_UserStats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trackId" TEXT NOT NULL,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "streak" INTEGER NOT NULL DEFAULT 0,
    "lastStudyDate" TEXT,
    CONSTRAINT "UserStats_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_UserStats" ("id", "lastStudyDate", "streak", "xp") SELECT "id", "lastStudyDate", "streak", "xp" FROM "UserStats";
DROP TABLE "UserStats";
ALTER TABLE "new_UserStats" RENAME TO "UserStats";
CREATE UNIQUE INDEX "UserStats_trackId_key" ON "UserStats"("trackId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Track_slug_key" ON "Track"("slug");
