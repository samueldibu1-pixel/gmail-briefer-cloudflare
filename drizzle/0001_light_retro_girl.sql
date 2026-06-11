CREATE TABLE `emails` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`gmailThreadId` varchar(255) NOT NULL,
	`gmailMessageId` varchar(255) NOT NULL,
	`sender` varchar(320) NOT NULL,
	`senderName` varchar(255),
	`subject` text,
	`body` text,
	`importance` enum('urgent','important','normal') NOT NULL DEFAULT 'normal',
	`summary` text,
	`keyActions` text,
	`receivedAt` timestamp NOT NULL,
	`dismissed` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emails_id` PRIMARY KEY(`id`),
	CONSTRAINT `emails_gmailMessageId_unique` UNIQUE(`gmailMessageId`)
);
--> statement-breakpoint
CREATE TABLE `userSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`checkFrequency` varchar(255) NOT NULL DEFAULT '0 */15 * * * *',
	`keywords` text,
	`vipSenders` text,
	`scheduleCronTaskUid` varchar(65),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userSettings_id` PRIMARY KEY(`id`),
	CONSTRAINT `userSettings_userId_unique` UNIQUE(`userId`)
);
