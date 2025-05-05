-- AlterTable
ALTER TABLE `jobapplications` ADD COLUMN `cover_letter` TEXT NULL,
    ADD COLUMN `linkedin_url` VARCHAR(255) NULL,
    ADD COLUMN `resume_path` VARCHAR(255) NULL;

-- AlterTable
ALTER TABLE `jobseekerprofile` ADD COLUMN `photo` VARCHAR(255) NULL;
