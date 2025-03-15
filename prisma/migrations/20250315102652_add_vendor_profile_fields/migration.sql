-- AlterTable
ALTER TABLE `vendorprofile` ADD COLUMN `benefits` TEXT NULL,
    ADD COLUMN `company_size` VARCHAR(50) NULL,
    ADD COLUMN `contact_email` VARCHAR(150) NULL,
    ADD COLUMN `contact_phone` VARCHAR(20) NULL,
    ADD COLUMN `founded_year` INTEGER NULL,
    ADD COLUMN `headquarters` VARCHAR(150) NULL,
    ADD COLUMN `industry` VARCHAR(100) NULL,
    ADD COLUMN `logo` VARCHAR(255) NULL,
    ADD COLUMN `profile_complete` INTEGER NULL DEFAULT 0,
    ADD COLUMN `social_facebook` VARCHAR(255) NULL,
    ADD COLUMN `social_linkedin` VARCHAR(255) NULL,
    ADD COLUMN `social_twitter` VARCHAR(255) NULL,
    ADD COLUMN `why_join_us` TEXT NULL;
