-- Bidang & skill di profil anggota.
CREATE TABLE `ProfileTag` (
    `id` VARCHAR(191) NOT NULL,
    `kind` ENUM('FIELD', 'SKILL') NOT NULL,
    `name` VARCHAR(40) NOT NULL,
    `official` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ProfileTag_kind_name_key`(`kind`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_UserTags` (
    `A` VARCHAR(191) NOT NULL,
    `B` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `_UserTags_AB_unique`(`A`, `B`),
    INDEX `_UserTags_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `_UserTags` ADD CONSTRAINT `_UserTags_A_fkey` FOREIGN KEY (`A`) REFERENCES `ProfileTag`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_UserTags` ADD CONSTRAINT `_UserTags_B_fkey` FOREIGN KEY (`B`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
