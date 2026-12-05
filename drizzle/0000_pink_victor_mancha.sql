CREATE TABLE `providers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`kind` text NOT NULL,
	`base_url` text,
	`default_model` text NOT NULL,
	`secret_key` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
