-- CreateEnum
CREATE TYPE "Sells" AS ENUM ('CLOTHING', 'UNDERWEAR', 'SWEETS', 'OTHER');

-- CreateEnum
CREATE TYPE "CurrentMethod" AS ENUM ('NOTEBOOK', 'SPREADSHEET', 'OTHER_APP', 'NONE');

-- CreateTable
CREATE TABLE "waitlist_leads" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "sells" "Sells" NOT NULL,
    "current_method" "CurrentMethod" NOT NULL,
    "consent_at" TIMESTAMPTZ(3) NOT NULL,
    "source" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waitlist_leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rate_limits" (
    "ip_hash" TEXT NOT NULL,
    "window_start" TIMESTAMPTZ(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "rate_limits_pkey" PRIMARY KEY ("ip_hash","window_start")
);

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_leads_whatsapp_key" ON "waitlist_leads"("whatsapp");

-- CreateIndex
CREATE INDEX "waitlist_leads_created_at_idx" ON "waitlist_leads"("created_at");

-- CreateIndex
CREATE INDEX "rate_limits_window_start_idx" ON "rate_limits"("window_start");
