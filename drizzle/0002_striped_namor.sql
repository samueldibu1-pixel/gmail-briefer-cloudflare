CREATE TABLE `emailStats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalEmails` int NOT NULL DEFAULT 0,
	`urgentCount` int NOT NULL DEFAULT 0,
	`importantCount` int NOT NULL DEFAULT 0,
	`normalCount` int NOT NULL DEFAULT 0,
	`archivedCount` int NOT NULL DEFAULT 0,
	`unreadCount` int NOT NULL DEFAULT 0,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailStats_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailStats_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
ALTER TABLE `emails` ADD `archived` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `emails` ADD `read` int DEFAULT 0 NOT NULL;