-- Denda keterlambatan & pembayaran tunai.
ALTER TABLE `dues_plans` ADD COLUMN `late_fee` INTEGER NOT NULL DEFAULT 0;
ALTER TABLE `dues_bills` ADD COLUMN `fine` INTEGER NULL;
ALTER TABLE `payments` MODIFY `proof_url` VARCHAR(191) NULL;
