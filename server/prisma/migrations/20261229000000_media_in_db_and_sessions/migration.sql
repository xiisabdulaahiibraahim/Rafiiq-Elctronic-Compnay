-- Bumped on password change so older sessions stop working
ALTER TABLE "users" ADD COLUMN "tokenVersion" INTEGER NOT NULL DEFAULT 0;

-- Uploaded images are stored in the database so they survive redeployment
ALTER TABLE "media" ADD COLUMN "data" BYTEA;

-- CreateIndex
CREATE UNIQUE INDEX "media_filename_key" ON "media"("filename");
