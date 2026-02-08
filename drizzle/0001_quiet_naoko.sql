CREATE TABLE `donations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`listingId` int NOT NULL,
	`donorUserId` int,
	`amount` decimal(12,2) NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'USD',
	`isAnonymous` boolean NOT NULL DEFAULT false,
	`donorName` varchar(100),
	`message` text,
	`status` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `donations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `helpListings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`category` enum('medical','disability','children','financial_crisis','war_disaster','elderly','education','housing','other') NOT NULL,
	`urgency` enum('normal','urgent','critical') NOT NULL DEFAULT 'normal',
	`country` varchar(100) NOT NULL,
	`city` varchar(100) NOT NULL,
	`region` varchar(100),
	`institution` varchar(255),
	`latitude` decimal(10,7),
	`longitude` decimal(10,7),
	`personName` varchar(100),
	`personAge` int,
	`personGender` enum('male','female','other','prefer_not_to_say'),
	`backgroundStory` text,
	`description` text NOT NULL,
	`currentCondition` text,
	`whyHelpNeeded` text,
	`consequences` text,
	`targetAmount` decimal(12,2) NOT NULL,
	`collectedAmount` decimal(12,2) NOT NULL DEFAULT '0',
	`currency` varchar(3) NOT NULL DEFAULT 'USD',
	`fundingPurpose` json,
	`deadline` timestamp,
	`phone` varchar(20),
	`whatsapp` varchar(20),
	`contactEmail` varchar(320),
	`donationMethods` json,
	`status` enum('draft','pending','approved','rejected','completed','expired') NOT NULL DEFAULT 'draft',
	`verificationLevel` enum('unverified','id_verified','ngo_verified','platform_verified') NOT NULL DEFAULT 'unverified',
	`adminNotes` text,
	`isSuccess` boolean NOT NULL DEFAULT false,
	`viewCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `helpListings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `listingMedia` (
	`id` int AUTO_INCREMENT NOT NULL,
	`listingId` int NOT NULL,
	`type` enum('image','video','document') NOT NULL,
	`url` text NOT NULL,
	`fileKey` varchar(512) NOT NULL,
	`filename` varchar(255),
	`mimeType` varchar(100),
	`isPrivate` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `listingMedia_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`listingId` int NOT NULL,
	`reporterUserId` int,
	`reason` enum('fraud','inappropriate','duplicate','misleading','other') NOT NULL,
	`description` text,
	`status` enum('pending','reviewed','resolved','dismissed') NOT NULL DEFAULT 'pending',
	`adminNotes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `verificationRecords` (
	`id` int AUTO_INCREMENT NOT NULL,
	`listingId` int NOT NULL,
	`userId` int NOT NULL,
	`idDocumentUrl` text,
	`idDocumentKey` varchar(512),
	`selfieUrl` text,
	`selfieKey` varchar(512),
	`ngoName` varchar(255),
	`ngoEndorsement` text,
	`adminReviewStatus` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`adminReviewNotes` text,
	`reviewedBy` int,
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `verificationRecords_id` PRIMARY KEY(`id`)
);
