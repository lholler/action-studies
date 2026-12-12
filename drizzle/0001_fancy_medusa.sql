CREATE TABLE `practice_takes` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`title` text NOT NULL,
	`notes` text NOT NULL,
	`tags` text NOT NULL,
	`object_key` text NOT NULL,
	`mime` text NOT NULL,
	`file_name` text NOT NULL,
	`expected_size` integer NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` text NOT NULL
);
