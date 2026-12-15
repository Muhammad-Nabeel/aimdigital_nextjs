-- CreateTable
CREATE TABLE "site_settings" (
    "id" INTEGER NOT NULL,
    "settings" JSONB NOT NULL,
    "modified_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);
