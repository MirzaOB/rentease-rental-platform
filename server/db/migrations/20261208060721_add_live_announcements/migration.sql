-- CreateTable
CREATE TABLE "live_announcements" (
    "id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "city_name" TEXT NOT NULL DEFAULT 'All India',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "live_announcements_pkey" PRIMARY KEY ("id")
);
