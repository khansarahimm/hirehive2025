-- AlterTable
ALTER TABLE `jobpostings` ADD COLUMN `experience_max` INTEGER NULL,
    ADD COLUMN `experience_min` INTEGER NULL,
    ADD COLUMN `job_type` ENUM('remote', 'onsite', 'hybrid') NULL DEFAULT 'onsite',
    ADD COLUMN `requirements` TEXT NULL,
    ADD COLUMN `who_should_apply` TEXT NULL;
