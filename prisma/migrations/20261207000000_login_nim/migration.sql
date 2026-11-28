-- NIM kosong ("") disamakan dengan NULL supaya tidak bentrok di unique index.
UPDATE `User` SET `nim` = NULL WHERE TRIM(`nim`) = '';

-- AlterTable
ALTER TABLE `User` MODIFY `email` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `User_nim_key` ON `User`(`nim`);

