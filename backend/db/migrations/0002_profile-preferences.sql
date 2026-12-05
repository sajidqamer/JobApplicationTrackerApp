CREATE TYPE "public"."sort_preference" AS ENUM('most_recent', 'oldest');--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "default_status" "application_status" DEFAULT 'applied' NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "default_sort" "sort_preference" DEFAULT 'most_recent' NOT NULL;