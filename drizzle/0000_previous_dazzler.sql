CREATE TABLE `drafts` (
	`owner_id` text NOT NULL,
	`clip_id` text NOT NULL,
	`document` text NOT NULL,
	`revision` integer DEFAULT 1 NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`owner_id`, `clip_id`)
);
--> statement-breakpoint
CREATE TABLE `publication_revisions` (
	`slug` text NOT NULL,
	`version` integer NOT NULL,
	`payload` text NOT NULL,
	`published_at` text NOT NULL,
	PRIMARY KEY(`slug`, `version`)
);
--> statement-breakpoint
CREATE TABLE `publications` (
	`slug` text PRIMARY KEY NOT NULL,
	`clip_id` text NOT NULL,
	`author_id` text NOT NULL,
	`payload` text NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`draft_revision` integer NOT NULL,
	`published_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `publications_clip_id_unique` ON `publications` (`clip_id`);