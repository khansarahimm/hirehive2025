/*
  Warnings:

  - You are about to drop the `vendorsubscriptions` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `vendorsubscriptions` DROP FOREIGN KEY `vendorsubscriptions_ibfk_1`;

-- DropForeignKey
ALTER TABLE `vendorsubscriptions` DROP FOREIGN KEY `vendorsubscriptions_ibfk_2`;

-- DropTable
DROP TABLE `vendorsubscriptions`;

-- CreateTable
CREATE TABLE `jobseekersubscriptions` (
    `subscription_id` INTEGER NOT NULL AUTO_INCREMENT,
    `jobseeker_id` INTEGER NOT NULL,
    `plan_id` INTEGER NOT NULL,
    `start_date` DATE NULL,
    `end_date` DATE NULL,
    `status` ENUM('active', 'inactive') NULL DEFAULT 'active',

    INDEX `jobseekersubscriptions_plan_id_idx`(`plan_id`),
    INDEX `jobseekersubscriptions_jobseeker_id_idx`(`jobseeker_id`),
    PRIMARY KEY (`subscription_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `jobseekersubscriptions` ADD CONSTRAINT `jobseekersubscriptions_jobseeker_id_fkey` FOREIGN KEY (`jobseeker_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE `jobseekersubscriptions` ADD CONSTRAINT `jobseekersubscriptions_plan_id_fkey` FOREIGN KEY (`plan_id`) REFERENCES `subscriptionplan`(`plan_id`) ON DELETE CASCADE ON UPDATE NO ACTION;
