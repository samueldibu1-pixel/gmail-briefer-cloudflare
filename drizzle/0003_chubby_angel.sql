CREATE TABLE `emailCredentials` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`smtpHost` varchar(255),
	`smtpPort` int,
	`smtpUser` varchar(320),
	`smtpPassword` text,
	`googleClientId` varchar(255),
	`googleClientSecret` text,
	`googleRefreshToken` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailCredentials_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailCredentials_userId_unique` UNIQUE(`userId`)
);
