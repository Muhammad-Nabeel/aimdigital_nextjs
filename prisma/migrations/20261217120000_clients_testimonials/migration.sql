-- CreateTable
CREATE TABLE "clients" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "website" TEXT NOT NULL,
    "logo" TEXT NOT NULL,
    "logo_alt" TEXT NOT NULL,
    "logo_padded" BOOLEAN NOT NULL DEFAULT false,
    "show_logo" BOOLEAN NOT NULL,
    "position" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "modified_at" TIMESTAMP(3) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "testimonials" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "name" TEXT,
    "role" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "verified_url" TEXT,
    "client_id" UUID,
    "published" BOOLEAN NOT NULL,
    "position" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "modified_at" TIMESTAMP(3) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "clients_name_key" ON "clients"("name");

-- CreateIndex
CREATE INDEX "testimonials_client_id_idx" ON "testimonials"("client_id");

-- AddForeignKey
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Copy the clients and testimonial that were in content/testimonials.ts, in the owner's order.
-- Logo permission confirmed by the owner on 11 December 2026 for every client except Samir & Aly.
INSERT INTO "clients" ("id", "name", "website", "logo", "logo_alt", "logo_padded", "show_logo", "position", "created_at", "modified_at")
VALUES
    (gen_random_uuid(), 'EasyTrip', 'https://easytrip.com.pk', '/clients/easytrip.webp', 'EasyTrip logo', false, true, 1, now(), now()),
    (gen_random_uuid(), 'Infinite Journey', 'https://infinitejourney.com.pk', '/clients/infinitejourney.png', 'Infinite Journey logo', false, true, 2, now(), now()),
    (gen_random_uuid(), 'Faremakers.com', 'https://faremakers.com', '/clients/faremakers.png', 'Faremakers.com logo', false, true, 3, now(), now()),
    (gen_random_uuid(), 'FastSports.tv', 'https://fastsports.tv', '/clients/fastsports.png', 'FastSports.tv logo', false, true, 4, now(), now()),
    (gen_random_uuid(), 'Almarah Foundation UK', 'https://almarah.org.uk', '/clients/almarah.png', 'Almarah Foundation UK logo', false, true, 5, now(), now()),
    (gen_random_uuid(), 'JanSport', 'https://www.jansport.com', '/clients/jansport.avif', 'JanSport logo', false, true, 6, now(), now()),
    (gen_random_uuid(), 'BusyBees Dubai', 'https://busybeesdubai.com', '/clients/busybees.png', 'BusyBees Dubai logo', false, true, 7, now(), now()),
    (gen_random_uuid(), 'Samir & Aly', 'https://samirandaly.com', '/clients/samir-and-aly.png', 'Samir & Aly logo', true, false, 8, now(), now());

-- Supplied for publication by the owner on 15 October 2026 (a direct client testimonial).
INSERT INTO "testimonials" ("id", "title", "name", "role", "company", "quote", "verified_url", "client_id", "published", "position", "created_at", "modified_at")
SELECT gen_random_uuid(), 'Amazing Designs and Quality Work!', NULL, 'Director', 'Faremakers',
    'AIM DIGITAL UK LTD delivered exactly what we needed — fast, professional, and on point. We''re extremely satisfied with their work and look forward to working with them again!',
    NULL, "id", true, 1, now(), now()
FROM "clients" WHERE "name" = 'Faremakers.com';
