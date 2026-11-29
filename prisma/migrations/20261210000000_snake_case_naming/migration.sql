-- DropForeignKeys (dibuat ulang dengan nama baru di bawah)
ALTER TABLE `ActionItem` DROP FOREIGN KEY `ActionItem_minuteId_fkey`;
ALTER TABLE `ActionItem` DROP FOREIGN KEY `ActionItem_picId_fkey`;
ALTER TABLE `Article` DROP FOREIGN KEY `Article_authorId_fkey`;
ALTER TABLE `Article` DROP FOREIGN KEY `Article_divisionId_fkey`;
ALTER TABLE `ArticleReview` DROP FOREIGN KEY `ArticleReview_articleId_fkey`;
ALTER TABLE `ArticleReview` DROP FOREIGN KEY `ArticleReview_reviewerId_fkey`;
ALTER TABLE `ArticleRevision` DROP FOREIGN KEY `ArticleRevision_articleId_fkey`;
ALTER TABLE `ArticleRevision` DROP FOREIGN KEY `ArticleRevision_editorId_fkey`;
ALTER TABLE `ArticleTag` DROP FOREIGN KEY `ArticleTag_articleId_fkey`;
ALTER TABLE `ArticleTag` DROP FOREIGN KEY `ArticleTag_tagId_fkey`;
ALTER TABLE `Attendance` DROP FOREIGN KEY `Attendance_eventId_fkey`;
ALTER TABLE `Attendance` DROP FOREIGN KEY `Attendance_userId_fkey`;
ALTER TABLE `AuditLog` DROP FOREIGN KEY `AuditLog_actorId_fkey`;
ALTER TABLE `Board` DROP FOREIGN KEY `Board_divisionId_fkey`;
ALTER TABLE `BoardCard` DROP FOREIGN KEY `BoardCard_boardId_fkey`;
ALTER TABLE `BoardCard` DROP FOREIGN KEY `BoardCard_columnId_fkey`;
ALTER TABLE `BoardCard` DROP FOREIGN KEY `BoardCard_createdById_fkey`;
ALTER TABLE `BoardColumn` DROP FOREIGN KEY `BoardColumn_boardId_fkey`;
ALTER TABLE `BoardComment` DROP FOREIGN KEY `BoardComment_authorId_fkey`;
ALTER TABLE `BoardComment` DROP FOREIGN KEY `BoardComment_cardId_fkey`;
ALTER TABLE `BoardNote` DROP FOREIGN KEY `BoardNote_boardId_fkey`;
ALTER TABLE `BoardNote` DROP FOREIGN KEY `BoardNote_createdById_fkey`;
ALTER TABLE `Channel` DROP FOREIGN KEY `Channel_divisionId_fkey`;
ALTER TABLE `Channel` DROP FOREIGN KEY `Channel_eventId_fkey`;
ALTER TABLE `ChannelMember` DROP FOREIGN KEY `ChannelMember_channelId_fkey`;
ALTER TABLE `ChannelMember` DROP FOREIGN KEY `ChannelMember_userId_fkey`;
ALTER TABLE `Disposition` DROP FOREIGN KEY `Disposition_letterId_fkey`;
ALTER TABLE `Disposition` DROP FOREIGN KEY `Disposition_toDivisionId_fkey`;
ALTER TABLE `Disposition` DROP FOREIGN KEY `Disposition_toUserId_fkey`;
ALTER TABLE `Division` DROP FOREIGN KEY `Division_periodId_fkey`;
ALTER TABLE `DivisionGrant` DROP FOREIGN KEY `DivisionGrant_divisionId_fkey`;
ALTER TABLE `DivisionGrant` DROP FOREIGN KEY `DivisionGrant_userId_fkey`;
ALTER TABLE `Document` DROP FOREIGN KEY `Document_periodId_fkey`;
ALTER TABLE `DuesBill` DROP FOREIGN KEY `DuesBill_planId_fkey`;
ALTER TABLE `DuesBill` DROP FOREIGN KEY `DuesBill_userId_fkey`;
ALTER TABLE `DuesPlan` DROP FOREIGN KEY `DuesPlan_divisionId_fkey`;
ALTER TABLE `DuesPlanMember` DROP FOREIGN KEY `DuesPlanMember_planId_fkey`;
ALTER TABLE `DuesPlanMember` DROP FOREIGN KEY `DuesPlanMember_userId_fkey`;
ALTER TABLE `Event` DROP FOREIGN KEY `Event_createdById_fkey`;
ALTER TABLE `Event` DROP FOREIGN KEY `Event_divisionId_fkey`;
ALTER TABLE `EventParticipant` DROP FOREIGN KEY `EventParticipant_eventId_fkey`;
ALTER TABLE `EventParticipant` DROP FOREIGN KEY `EventParticipant_userId_fkey`;
ALTER TABLE `Form` DROP FOREIGN KEY `Form_createdById_fkey`;
ALTER TABLE `FormResponse` DROP FOREIGN KEY `FormResponse_formId_fkey`;
ALTER TABLE `FormResponse` DROP FOREIGN KEY `FormResponse_userId_fkey`;
ALTER TABLE `LeaveRequest` DROP FOREIGN KEY `LeaveRequest_decidedById_fkey`;
ALTER TABLE `LeaveRequest` DROP FOREIGN KEY `LeaveRequest_eventId_fkey`;
ALTER TABLE `LeaveRequest` DROP FOREIGN KEY `LeaveRequest_userId_fkey`;
ALTER TABLE `MeetingMinute` DROP FOREIGN KEY `MeetingMinute_eventId_fkey`;
ALTER TABLE `Membership` DROP FOREIGN KEY `Membership_divisionId_fkey`;
ALTER TABLE `Membership` DROP FOREIGN KEY `Membership_periodId_fkey`;
ALTER TABLE `Membership` DROP FOREIGN KEY `Membership_roleId_fkey`;
ALTER TABLE `Membership` DROP FOREIGN KEY `Membership_userId_fkey`;
ALTER TABLE `Message` DROP FOREIGN KEY `Message_channelId_fkey`;
ALTER TABLE `Message` DROP FOREIGN KEY `Message_replyToId_fkey`;
ALTER TABLE `Message` DROP FOREIGN KEY `Message_senderId_fkey`;
ALTER TABLE `Notification` DROP FOREIGN KEY `Notification_userId_fkey`;
ALTER TABLE `Payment` DROP FOREIGN KEY `Payment_userId_fkey`;
ALTER TABLE `Payment` DROP FOREIGN KEY `Payment_verifiedById_fkey`;
ALTER TABLE `PaymentBill` DROP FOREIGN KEY `PaymentBill_billId_fkey`;
ALTER TABLE `PaymentBill` DROP FOREIGN KEY `PaymentBill_paymentId_fkey`;
ALTER TABLE `PhotoboothTemplate` DROP FOREIGN KEY `PhotoboothTemplate_createdById_fkey`;
ALTER TABLE `PointLedger` DROP FOREIGN KEY `PointLedger_createdById_fkey`;
ALTER TABLE `PointLedger` DROP FOREIGN KEY `PointLedger_periodId_fkey`;
ALTER TABLE `PointLedger` DROP FOREIGN KEY `PointLedger_userId_fkey`;
ALTER TABLE `PointRule` DROP FOREIGN KEY `PointRule_updatedById_fkey`;
ALTER TABLE `RefreshToken` DROP FOREIGN KEY `RefreshToken_userId_fkey`;
ALTER TABLE `RolePermission` DROP FOREIGN KEY `RolePermission_permissionId_fkey`;
ALTER TABLE `RolePermission` DROP FOREIGN KEY `RolePermission_roleId_fkey`;
ALTER TABLE `ShortLink` DROP FOREIGN KEY `ShortLink_createdById_fkey`;
ALTER TABLE `Signature` DROP FOREIGN KEY `Signature_signerId_fkey`;
ALTER TABLE `SlotEntry` DROP FOREIGN KEY `SlotEntry_groupId_fkey`;
ALTER TABLE `SlotEntry` DROP FOREIGN KEY `SlotEntry_listId_fkey`;
ALTER TABLE `SlotEntry` DROP FOREIGN KEY `SlotEntry_userId_fkey`;
ALTER TABLE `SlotGroup` DROP FOREIGN KEY `SlotGroup_listId_fkey`;
ALTER TABLE `SlotList` DROP FOREIGN KEY `SlotList_createdById_fkey`;
ALTER TABLE `Upload` DROP FOREIGN KEY `Upload_ownerId_fkey`;
ALTER TABLE `_CardAssignees` DROP FOREIGN KEY `_CardAssignees_A_fkey`;
ALTER TABLE `_CardAssignees` DROP FOREIGN KEY `_CardAssignees_B_fkey`;
ALTER TABLE `_UserTags` DROP FOREIGN KEY `_UserTags_A_fkey`;
ALTER TABLE `_UserTags` DROP FOREIGN KEY `_UserTags_B_fkey`;
-- Standarisasi penamaan: tabel snake_case jamak, kolom snake_case. Data tidak berubah (hanya RENAME).

-- RenameTables
RENAME TABLE `User` TO `users`;
RENAME TABLE `Role` TO `roles`;
RENAME TABLE `Permission` TO `permissions`;
RENAME TABLE `RolePermission` TO `role_permissions`;
RENAME TABLE `Period` TO `periods`;
RENAME TABLE `Division` TO `divisions`;
RENAME TABLE `Membership` TO `memberships`;
RENAME TABLE `RefreshToken` TO `refresh_tokens`;
RENAME TABLE `Article` TO `articles`;
RENAME TABLE `ArticleRevision` TO `article_revisions`;
RENAME TABLE `ArticleReview` TO `article_reviews`;
RENAME TABLE `Tag` TO `tags`;
RENAME TABLE `ArticleTag` TO `article_tags`;
RENAME TABLE `Page` TO `pages`;
RENAME TABLE `Event` TO `events`;
RENAME TABLE `EventParticipant` TO `event_participants`;
RENAME TABLE `Attendance` TO `attendances`;
RENAME TABLE `LeaveRequest` TO `leave_requests`;
RENAME TABLE `PointRule` TO `point_rules`;
RENAME TABLE `PointLedger` TO `point_ledgers`;
RENAME TABLE `BankAccount` TO `bank_accounts`;
RENAME TABLE `DuesPlan` TO `dues_plans`;
RENAME TABLE `DuesPlanMember` TO `dues_plan_members`;
RENAME TABLE `DuesBill` TO `dues_bills`;
RENAME TABLE `Payment` TO `payments`;
RENAME TABLE `PaymentBill` TO `payment_bills`;
RENAME TABLE `CashTransaction` TO `cash_transactions`;
RENAME TABLE `Letter` TO `letters`;
RENAME TABLE `Disposition` TO `dispositions`;
RENAME TABLE `MeetingMinute` TO `meeting_minutes`;
RENAME TABLE `ActionItem` TO `action_items`;
RENAME TABLE `Document` TO `documents`;
RENAME TABLE `Channel` TO `channels`;
RENAME TABLE `ChannelMember` TO `channel_members`;
RENAME TABLE `Message` TO `messages`;
RENAME TABLE `Notification` TO `notifications`;
RENAME TABLE `AuditLog` TO `audit_logs`;
RENAME TABLE `Upload` TO `uploads`;
RENAME TABLE `DivisionGrant` TO `division_grants`;
RENAME TABLE `Board` TO `boards`;
RENAME TABLE `BoardColumn` TO `board_columns`;
RENAME TABLE `BoardCard` TO `board_cards`;
RENAME TABLE `BoardComment` TO `board_comments`;
RENAME TABLE `BoardNote` TO `board_notes`;
RENAME TABLE `ShortLink` TO `short_links`;
RENAME TABLE `Form` TO `forms`;
RENAME TABLE `FormResponse` TO `form_responses`;
RENAME TABLE `SlotList` TO `slot_lists`;
RENAME TABLE `SlotGroup` TO `slot_groups`;
RENAME TABLE `SlotEntry` TO `slot_entries`;
RENAME TABLE `Signature` TO `signatures`;
RENAME TABLE `ProfileTag` TO `profile_tags`;
RENAME TABLE `PhotoboothTemplate` TO `photobooth_templates`;

-- RenameColumns (CHANGE agar jalan di MySQL & MariaDB < 10.5)
ALTER TABLE `users`
    CHANGE `passwordHash` `password_hash` VARCHAR(191) NOT NULL,
    CHANGE `avatarUrl` `avatar_url` VARCHAR(191) NULL,
    CHANGE `coverUrl` `cover_url` VARCHAR(191) NULL,
    CHANGE `profilePublic` `profile_public` BOOLEAN NOT NULL DEFAULT true,
    CHANGE `deviceId` `device_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
    CHANGE `deletedAt` `deleted_at` DATETIME(3) NULL;
ALTER TABLE `roles`
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `permissions`
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `role_permissions`
    CHANGE `roleId` `role_id` VARCHAR(191) NOT NULL,
    CHANGE `permissionId` `permission_id` VARCHAR(191) NOT NULL;
ALTER TABLE `periods`
    CHANGE `startDate` `start_date` DATETIME(3) NOT NULL,
    CHANGE `endDate` `end_date` DATETIME(3) NOT NULL,
    CHANGE `isActive` `is_active` BOOLEAN NOT NULL DEFAULT false,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `divisions`
    CHANGE `periodId` `period_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `memberships`
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `periodId` `period_id` VARCHAR(191) NOT NULL,
    CHANGE `roleId` `role_id` VARCHAR(191) NOT NULL,
    CHANGE `divisionId` `division_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `refresh_tokens`
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `tokenHash` `token_hash` VARCHAR(191) NOT NULL,
    CHANGE `expiresAt` `expires_at` DATETIME(3) NOT NULL,
    CHANGE `revokedAt` `revoked_at` DATETIME(3) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `articles`
    CHANGE `contentJson` `content_json` JSON NULL,
    CHANGE `contentHtml` `content_html` LONGTEXT NULL,
    CHANGE `coverUrl` `cover_url` VARCHAR(191) NULL,
    CHANGE `coverAlt` `cover_alt` VARCHAR(191) NULL,
    CHANGE `authorId` `author_id` VARCHAR(191) NOT NULL,
    CHANGE `divisionId` `division_id` VARCHAR(191) NULL,
    CHANGE `publishedAt` `published_at` DATETIME(3) NULL,
    CHANGE `scheduledAt` `scheduled_at` DATETIME(3) NULL,
    CHANGE `seoTitle` `seo_title` VARCHAR(191) NULL,
    CHANGE `seoDesc` `seo_desc` VARCHAR(191) NULL,
    CHANGE `viewCount` `view_count` INTEGER NOT NULL DEFAULT 0,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
    CHANGE `deletedAt` `deleted_at` DATETIME(3) NULL;
ALTER TABLE `article_revisions`
    CHANGE `articleId` `article_id` VARCHAR(191) NOT NULL,
    CHANGE `contentJson` `content_json` JSON NOT NULL,
    CHANGE `editorId` `editor_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `article_reviews`
    CHANGE `articleId` `article_id` VARCHAR(191) NOT NULL,
    CHANGE `reviewerId` `reviewer_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `tags`
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `article_tags`
    CHANGE `articleId` `article_id` VARCHAR(191) NOT NULL,
    CHANGE `tagId` `tag_id` VARCHAR(191) NOT NULL;
ALTER TABLE `pages`
    CHANGE `contentJson` `content_json` JSON NULL,
    CHANGE `contentHtml` `content_html` LONGTEXT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
    CHANGE `deletedAt` `deleted_at` DATETIME(3) NULL;
ALTER TABLE `events`
    CHANGE `startAt` `start_at` DATETIME(3) NOT NULL,
    CHANGE `endAt` `end_at` DATETIME(3) NOT NULL,
    CHANGE `lateAfter` `late_after` DATETIME(3) NOT NULL,
    CHANGE `radiusM` `radius_m` INTEGER NULL,
    CHANGE `geofenceOn` `geofence_on` BOOLEAN NOT NULL DEFAULT false,
    CHANGE `pointHadir` `point_hadir` INTEGER NULL,
    CHANGE `pointTelat` `point_telat` INTEGER NULL,
    CHANGE `divisionId` `division_id` VARCHAR(191) NULL,
    CHANGE `createdById` `created_by_id` VARCHAR(191) NOT NULL,
    CHANGE `attendanceStatus` `attendance_status` ENUM('CLOSED', 'OPEN', 'DONE') NOT NULL DEFAULT 'CLOSED',
    CHANGE `qrSecret` `qr_secret` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
    CHANGE `deletedAt` `deleted_at` DATETIME(3) NULL;
ALTER TABLE `event_participants`
    CHANGE `eventId` `event_id` VARCHAR(191) NOT NULL,
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL;
ALTER TABLE `attendances`
    CHANGE `eventId` `event_id` VARCHAR(191) NOT NULL,
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `scannedAt` `scanned_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `deviceId` `device_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `leave_requests`
    CHANGE `eventId` `event_id` VARCHAR(191) NOT NULL,
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `videoUrl` `video_url` VARCHAR(191) NULL,
    CHANGE `attachmentUrl` `attachment_url` VARCHAR(191) NULL,
    CHANGE `decidedById` `decided_by_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `point_rules`
    CHANGE `isActive` `is_active` BOOLEAN NOT NULL DEFAULT true,
    CHANGE `updatedById` `updated_by_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `point_ledgers`
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `periodId` `period_id` VARCHAR(191) NOT NULL,
    CHANGE `sourceType` `source_type` ENUM('ATTENDANCE', 'ARTICLE', 'KAS', 'MANUAL') NOT NULL,
    CHANGE `sourceId` `source_id` VARCHAR(191) NULL,
    CHANGE `createdById` `created_by_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `bank_accounts`
    CHANGE `bankName` `bank_name` VARCHAR(191) NOT NULL,
    CHANGE `accountNumber` `account_number` VARCHAR(191) NOT NULL,
    CHANGE `accountName` `account_name` VARCHAR(191) NOT NULL,
    CHANGE `qrisImageUrl` `qris_image_url` VARCHAR(191) NULL,
    CHANGE `treasuryDivisionId` `treasury_division_id` VARCHAR(191) NULL,
    CHANGE `isActive` `is_active` BOOLEAN NOT NULL DEFAULT true,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `dues_plans`
    CHANGE `dueDay` `due_day` INTEGER NULL,
    CHANGE `dueDate` `due_date` DATETIME(3) NULL,
    CHANGE `divisionId` `division_id` VARCHAR(191) NULL,
    CHANGE `treasuryDivisionId` `treasury_division_id` VARCHAR(191) NULL,
    CHANGE `isActive` `is_active` BOOLEAN NOT NULL DEFAULT true,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
    CHANGE `deletedAt` `deleted_at` DATETIME(3) NULL;
ALTER TABLE `dues_plan_members`
    CHANGE `planId` `plan_id` VARCHAR(191) NOT NULL,
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL;
ALTER TABLE `dues_bills`
    CHANGE `planId` `plan_id` VARCHAR(191) NOT NULL,
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `periodLabel` `period_label` VARCHAR(191) NOT NULL,
    CHANGE `dueDate` `due_date` DATETIME(3) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `payments`
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `transferDate` `transfer_date` DATETIME(3) NOT NULL,
    CHANGE `proofUrl` `proof_url` VARCHAR(191) NOT NULL,
    CHANGE `treasuryDivisionId` `treasury_division_id` VARCHAR(191) NULL,
    CHANGE `verifiedById` `verified_by_id` VARCHAR(191) NULL,
    CHANGE `rejectReason` `reject_reason` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `payment_bills`
    CHANGE `paymentId` `payment_id` VARCHAR(191) NOT NULL,
    CHANGE `billId` `bill_id` VARCHAR(191) NOT NULL;
ALTER TABLE `cash_transactions`
    CHANGE `attachmentUrl` `attachment_url` VARCHAR(191) NULL,
    CHANGE `treasuryDivisionId` `treasury_division_id` VARCHAR(191) NULL,
    CHANGE `refType` `ref_type` VARCHAR(191) NULL,
    CHANGE `refId` `ref_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
    CHANGE `deletedAt` `deleted_at` DATETIME(3) NULL;
ALTER TABLE `letters`
    CHANGE `fileUrl` `file_url` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
    CHANGE `deletedAt` `deleted_at` DATETIME(3) NULL;
ALTER TABLE `dispositions`
    CHANGE `letterId` `letter_id` VARCHAR(191) NOT NULL,
    CHANGE `toUserId` `to_user_id` VARCHAR(191) NULL,
    CHANGE `toDivisionId` `to_division_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `meeting_minutes`
    CHANGE `eventId` `event_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `action_items`
    CHANGE `minuteId` `minute_id` VARCHAR(191) NOT NULL,
    CHANGE `picId` `pic_id` VARCHAR(191) NOT NULL,
    CHANGE `dueDate` `due_date` DATETIME(3) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `documents`
    CHANGE `periodId` `period_id` VARCHAR(191) NULL,
    CHANGE `fileUrl` `file_url` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
    CHANGE `deletedAt` `deleted_at` DATETIME(3) NULL;
ALTER TABLE `channels`
    CHANGE `readOnly` `read_only` BOOLEAN NOT NULL DEFAULT false,
    CHANGE `createdById` `created_by_id` VARCHAR(191) NULL,
    CHANGE `archivedAt` `archived_at` DATETIME(3) NULL,
    CHANGE `divisionId` `division_id` VARCHAR(191) NULL,
    CHANGE `eventId` `event_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `channel_members`
    CHANGE `channelId` `channel_id` VARCHAR(191) NOT NULL,
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `isMember` `is_member` BOOLEAN NOT NULL DEFAULT false,
    CHANGE `mutedUntil` `muted_until` DATETIME(3) NULL,
    CHANGE `lastReadAt` `last_read_at` DATETIME(3) NULL;
ALTER TABLE `messages`
    CHANGE `channelId` `channel_id` VARCHAR(191) NOT NULL,
    CHANGE `senderId` `sender_id` VARCHAR(191) NOT NULL,
    CHANGE `replyToId` `reply_to_id` VARCHAR(191) NULL,
    CHANGE `editedAt` `edited_at` DATETIME(3) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
    CHANGE `deletedAt` `deleted_at` DATETIME(3) NULL;
ALTER TABLE `notifications`
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `readAt` `read_at` DATETIME(3) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `audit_logs`
    CHANGE `actorId` `actor_id` VARCHAR(191) NULL,
    CHANGE `entityId` `entity_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `uploads`
    CHANGE `isPrivate` `is_private` BOOLEAN NOT NULL DEFAULT true,
    CHANGE `ownerId` `owner_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `division_grants`
    CHANGE `divisionId` `division_id` VARCHAR(191) NOT NULL,
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `grantedById` `granted_by_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
ALTER TABLE `boards`
    CHANGE `divisionId` `division_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `board_columns`
    CHANGE `boardId` `board_id` VARCHAR(191) NOT NULL,
    CHANGE `isDone` `is_done` BOOLEAN NOT NULL DEFAULT false,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `board_cards`
    CHANGE `boardId` `board_id` VARCHAR(191) NOT NULL,
    CHANGE `columnId` `column_id` VARCHAR(191) NOT NULL,
    CHANGE `dueDate` `due_date` DATETIME(3) NULL,
    CHANGE `createdById` `created_by_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `board_comments`
    CHANGE `cardId` `card_id` VARCHAR(191) NOT NULL,
    CHANGE `authorId` `author_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `board_notes`
    CHANGE `boardId` `board_id` VARCHAR(191) NOT NULL,
    CHANGE `createdById` `created_by_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `short_links`
    CHANGE `createdById` `created_by_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `forms`
    CHANGE `isOpen` `is_open` BOOLEAN NOT NULL DEFAULT true,
    CHANGE `closesAt` `closes_at` DATETIME(3) NULL,
    CHANGE `onePerUser` `one_per_user` BOOLEAN NOT NULL DEFAULT true,
    CHANGE `createdById` `created_by_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `form_responses`
    CHANGE `formId` `form_id` VARCHAR(191) NOT NULL,
    CHANGE `userId` `user_id` VARCHAR(191) NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
ALTER TABLE `slot_lists`
    CHANGE `optionNoun` `option_noun` VARCHAR(191) NOT NULL DEFAULT 'Kelompok',
    CHANGE `joinLabel` `join_label` VARCHAR(191) NOT NULL DEFAULT 'Gabung',
    CHANGE `isOpen` `is_open` BOOLEAN NOT NULL DEFAULT true,
    CHANGE `closesAt` `closes_at` DATETIME(3) NULL,
    CHANGE `createdById` `created_by_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `slot_groups`
    CHANGE `listId` `list_id` VARCHAR(191) NOT NULL;
ALTER TABLE `slot_entries`
    CHANGE `listId` `list_id` VARCHAR(191) NOT NULL,
    CHANGE `groupId` `group_id` VARCHAR(191) NOT NULL,
    CHANGE `userId` `user_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
ALTER TABLE `signatures`
    CHANGE `signerTitle` `signer_title` VARCHAR(191) NOT NULL,
    CHANGE `signedAt` `signed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `revokedAt` `revoked_at` DATETIME(3) NULL,
    CHANGE `signerId` `signer_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;
ALTER TABLE `profile_tags`
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
ALTER TABLE `photobooth_templates`
    CHANGE `createdById` `created_by_id` VARCHAR(191) NOT NULL,
    CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;

-- Indeks & foreign key dengan nama baru (DROP/CREATE agar jalan di MariaDB < 10.5)
-- DropIndex
DROP INDEX `ActionItem_minuteId_fkey` ON `action_items`;
-- DropIndex
DROP INDEX `ActionItem_picId_fkey` ON `action_items`;
-- DropIndex
DROP INDEX `ArticleReview_articleId_fkey` ON `article_reviews`;
-- DropIndex
DROP INDEX `ArticleReview_reviewerId_fkey` ON `article_reviews`;
-- DropIndex
DROP INDEX `ArticleRevision_articleId_fkey` ON `article_revisions`;
-- DropIndex
DROP INDEX `ArticleRevision_editorId_fkey` ON `article_revisions`;
-- DropIndex
DROP INDEX `ArticleTag_tagId_fkey` ON `article_tags`;
-- DropIndex
DROP INDEX `Article_authorId_fkey` ON `articles`;
-- DropIndex
DROP INDEX `Article_divisionId_fkey` ON `articles`;
-- DropIndex
DROP INDEX `Attendance_userId_fkey` ON `attendances`;
-- DropIndex
DROP INDEX `AuditLog_actorId_fkey` ON `audit_logs`;
-- DropIndex
DROP INDEX `BoardCard_boardId_fkey` ON `board_cards`;
-- DropIndex
DROP INDEX `BoardCard_createdById_fkey` ON `board_cards`;
-- DropIndex
DROP INDEX `BoardComment_authorId_fkey` ON `board_comments`;
-- DropIndex
DROP INDEX `BoardNote_createdById_fkey` ON `board_notes`;
-- DropIndex
DROP INDEX `ChannelMember_userId_fkey` ON `channel_members`;
-- DropIndex
DROP INDEX `Channel_divisionId_fkey` ON `channels`;
-- DropIndex
DROP INDEX `Channel_eventId_fkey` ON `channels`;
-- DropIndex
DROP INDEX `Disposition_letterId_fkey` ON `dispositions`;
-- DropIndex
DROP INDEX `Disposition_toDivisionId_fkey` ON `dispositions`;
-- DropIndex
DROP INDEX `Disposition_toUserId_fkey` ON `dispositions`;
-- DropIndex
DROP INDEX `DivisionGrant_userId_fkey` ON `division_grants`;
-- DropIndex
DROP INDEX `Document_periodId_fkey` ON `documents`;
-- DropIndex
DROP INDEX `DuesBill_userId_fkey` ON `dues_bills`;
-- DropIndex
DROP INDEX `DuesPlan_divisionId_fkey` ON `dues_plans`;
-- DropIndex
DROP INDEX `EventParticipant_userId_fkey` ON `event_participants`;
-- DropIndex
DROP INDEX `Event_createdById_fkey` ON `events`;
-- DropIndex
DROP INDEX `Event_divisionId_fkey` ON `events`;
-- DropIndex
DROP INDEX `FormResponse_userId_fkey` ON `form_responses`;
-- DropIndex
DROP INDEX `Form_createdById_fkey` ON `forms`;
-- DropIndex
DROP INDEX `LeaveRequest_decidedById_fkey` ON `leave_requests`;
-- DropIndex
DROP INDEX `LeaveRequest_userId_fkey` ON `leave_requests`;
-- DropIndex
DROP INDEX `MeetingMinute_eventId_fkey` ON `meeting_minutes`;
-- DropIndex
DROP INDEX `Membership_divisionId_fkey` ON `memberships`;
-- DropIndex
DROP INDEX `Membership_periodId_fkey` ON `memberships`;
-- DropIndex
DROP INDEX `Membership_roleId_fkey` ON `memberships`;
-- DropIndex
DROP INDEX `Message_replyToId_fkey` ON `messages`;
-- DropIndex
DROP INDEX `Message_senderId_fkey` ON `messages`;
-- DropIndex
DROP INDEX `PaymentBill_billId_fkey` ON `payment_bills`;
-- DropIndex
DROP INDEX `Payment_userId_fkey` ON `payments`;
-- DropIndex
DROP INDEX `Payment_verifiedById_fkey` ON `payments`;
-- DropIndex
DROP INDEX `PhotoboothTemplate_createdById_fkey` ON `photobooth_templates`;
-- DropIndex
DROP INDEX `PointLedger_createdById_fkey` ON `point_ledgers`;
-- DropIndex
DROP INDEX `PointLedger_userId_fkey` ON `point_ledgers`;
-- DropIndex
DROP INDEX `PointRule_updatedById_fkey` ON `point_rules`;
-- DropIndex
DROP INDEX `RefreshToken_userId_fkey` ON `refresh_tokens`;
-- DropIndex
DROP INDEX `RolePermission_permissionId_fkey` ON `role_permissions`;
-- DropIndex
DROP INDEX `ShortLink_createdById_fkey` ON `short_links`;
-- DropIndex
DROP INDEX `SlotEntry_userId_fkey` ON `slot_entries`;
-- DropIndex
DROP INDEX `SlotList_createdById_fkey` ON `slot_lists`;
-- DropIndex
DROP INDEX `Upload_ownerId_fkey` ON `uploads`;
-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_permission_id_fkey` FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `divisions` ADD CONSTRAINT `divisions_period_id_fkey` FOREIGN KEY (`period_id`) REFERENCES `periods`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `memberships` ADD CONSTRAINT `memberships_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `memberships` ADD CONSTRAINT `memberships_period_id_fkey` FOREIGN KEY (`period_id`) REFERENCES `periods`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `memberships` ADD CONSTRAINT `memberships_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `memberships` ADD CONSTRAINT `memberships_division_id_fkey` FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `refresh_tokens` ADD CONSTRAINT `refresh_tokens_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `articles` ADD CONSTRAINT `articles_author_id_fkey` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `articles` ADD CONSTRAINT `articles_division_id_fkey` FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `article_revisions` ADD CONSTRAINT `article_revisions_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `article_revisions` ADD CONSTRAINT `article_revisions_editor_id_fkey` FOREIGN KEY (`editor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `article_reviews` ADD CONSTRAINT `article_reviews_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `article_reviews` ADD CONSTRAINT `article_reviews_reviewer_id_fkey` FOREIGN KEY (`reviewer_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `article_tags` ADD CONSTRAINT `article_tags_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `article_tags` ADD CONSTRAINT `article_tags_tag_id_fkey` FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `events` ADD CONSTRAINT `events_division_id_fkey` FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `events` ADD CONSTRAINT `events_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `event_participants` ADD CONSTRAINT `event_participants_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `event_participants` ADD CONSTRAINT `event_participants_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `attendances` ADD CONSTRAINT `attendances_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `attendances` ADD CONSTRAINT `attendances_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `leave_requests` ADD CONSTRAINT `leave_requests_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `leave_requests` ADD CONSTRAINT `leave_requests_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `leave_requests` ADD CONSTRAINT `leave_requests_decided_by_id_fkey` FOREIGN KEY (`decided_by_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `point_rules` ADD CONSTRAINT `point_rules_updated_by_id_fkey` FOREIGN KEY (`updated_by_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `point_ledgers` ADD CONSTRAINT `point_ledgers_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `point_ledgers` ADD CONSTRAINT `point_ledgers_period_id_fkey` FOREIGN KEY (`period_id`) REFERENCES `periods`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `point_ledgers` ADD CONSTRAINT `point_ledgers_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `dues_plans` ADD CONSTRAINT `dues_plans_division_id_fkey` FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `dues_plan_members` ADD CONSTRAINT `dues_plan_members_plan_id_fkey` FOREIGN KEY (`plan_id`) REFERENCES `dues_plans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `dues_plan_members` ADD CONSTRAINT `dues_plan_members_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `dues_bills` ADD CONSTRAINT `dues_bills_plan_id_fkey` FOREIGN KEY (`plan_id`) REFERENCES `dues_plans`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `dues_bills` ADD CONSTRAINT `dues_bills_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `payments` ADD CONSTRAINT `payments_verified_by_id_fkey` FOREIGN KEY (`verified_by_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `payment_bills` ADD CONSTRAINT `payment_bills_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `payments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `payment_bills` ADD CONSTRAINT `payment_bills_bill_id_fkey` FOREIGN KEY (`bill_id`) REFERENCES `dues_bills`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `dispositions` ADD CONSTRAINT `dispositions_letter_id_fkey` FOREIGN KEY (`letter_id`) REFERENCES `letters`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `dispositions` ADD CONSTRAINT `dispositions_to_user_id_fkey` FOREIGN KEY (`to_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `dispositions` ADD CONSTRAINT `dispositions_to_division_id_fkey` FOREIGN KEY (`to_division_id`) REFERENCES `divisions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `meeting_minutes` ADD CONSTRAINT `meeting_minutes_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `action_items` ADD CONSTRAINT `action_items_minute_id_fkey` FOREIGN KEY (`minute_id`) REFERENCES `meeting_minutes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `action_items` ADD CONSTRAINT `action_items_pic_id_fkey` FOREIGN KEY (`pic_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `documents` ADD CONSTRAINT `documents_period_id_fkey` FOREIGN KEY (`period_id`) REFERENCES `periods`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `channels` ADD CONSTRAINT `channels_division_id_fkey` FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `channels` ADD CONSTRAINT `channels_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `channel_members` ADD CONSTRAINT `channel_members_channel_id_fkey` FOREIGN KEY (`channel_id`) REFERENCES `channels`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `channel_members` ADD CONSTRAINT `channel_members_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `messages` ADD CONSTRAINT `messages_channel_id_fkey` FOREIGN KEY (`channel_id`) REFERENCES `channels`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `messages` ADD CONSTRAINT `messages_sender_id_fkey` FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `messages` ADD CONSTRAINT `messages_reply_to_id_fkey` FOREIGN KEY (`reply_to_id`) REFERENCES `messages`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `uploads` ADD CONSTRAINT `uploads_owner_id_fkey` FOREIGN KEY (`owner_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `division_grants` ADD CONSTRAINT `division_grants_division_id_fkey` FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `division_grants` ADD CONSTRAINT `division_grants_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `boards` ADD CONSTRAINT `boards_division_id_fkey` FOREIGN KEY (`division_id`) REFERENCES `divisions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `board_columns` ADD CONSTRAINT `board_columns_board_id_fkey` FOREIGN KEY (`board_id`) REFERENCES `boards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `board_cards` ADD CONSTRAINT `board_cards_board_id_fkey` FOREIGN KEY (`board_id`) REFERENCES `boards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `board_cards` ADD CONSTRAINT `board_cards_column_id_fkey` FOREIGN KEY (`column_id`) REFERENCES `board_columns`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `board_cards` ADD CONSTRAINT `board_cards_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `board_comments` ADD CONSTRAINT `board_comments_card_id_fkey` FOREIGN KEY (`card_id`) REFERENCES `board_cards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `board_comments` ADD CONSTRAINT `board_comments_author_id_fkey` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `board_notes` ADD CONSTRAINT `board_notes_board_id_fkey` FOREIGN KEY (`board_id`) REFERENCES `boards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `board_notes` ADD CONSTRAINT `board_notes_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `short_links` ADD CONSTRAINT `short_links_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `forms` ADD CONSTRAINT `forms_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `form_responses` ADD CONSTRAINT `form_responses_form_id_fkey` FOREIGN KEY (`form_id`) REFERENCES `forms`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `form_responses` ADD CONSTRAINT `form_responses_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `slot_lists` ADD CONSTRAINT `slot_lists_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `slot_groups` ADD CONSTRAINT `slot_groups_list_id_fkey` FOREIGN KEY (`list_id`) REFERENCES `slot_lists`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `slot_entries` ADD CONSTRAINT `slot_entries_list_id_fkey` FOREIGN KEY (`list_id`) REFERENCES `slot_lists`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `slot_entries` ADD CONSTRAINT `slot_entries_group_id_fkey` FOREIGN KEY (`group_id`) REFERENCES `slot_groups`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `slot_entries` ADD CONSTRAINT `slot_entries_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `signatures` ADD CONSTRAINT `signatures_signer_id_fkey` FOREIGN KEY (`signer_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `photobooth_templates` ADD CONSTRAINT `photobooth_templates_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `_CardAssignees` ADD CONSTRAINT `_CardAssignees_A_fkey` FOREIGN KEY (`A`) REFERENCES `board_cards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `_CardAssignees` ADD CONSTRAINT `_CardAssignees_B_fkey` FOREIGN KEY (`B`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `_UserTags` ADD CONSTRAINT `_UserTags_A_fkey` FOREIGN KEY (`A`) REFERENCES `profile_tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey
ALTER TABLE `_UserTags` ADD CONSTRAINT `_UserTags_B_fkey` FOREIGN KEY (`B`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
-- RedefineIndex
CREATE UNIQUE INDEX `articles_slug_key` ON `articles`(`slug`);
DROP INDEX `Article_slug_key` ON `articles`;
-- RedefineIndex
CREATE INDEX `articles_status_kind_published_at_idx` ON `articles`(`status`, `kind`, `published_at`);
DROP INDEX `Article_status_kind_publishedAt_idx` ON `articles`;
-- RedefineIndex
CREATE UNIQUE INDEX `attendances_event_id_user_id_key` ON `attendances`(`event_id`, `user_id`);
DROP INDEX `Attendance_eventId_userId_key` ON `attendances`;
-- RedefineIndex
CREATE INDEX `audit_logs_entity_entity_id_idx` ON `audit_logs`(`entity`, `entity_id`);
DROP INDEX `AuditLog_entity_entityId_idx` ON `audit_logs`;
-- RedefineIndex
CREATE INDEX `bank_accounts_treasury_division_id_idx` ON `bank_accounts`(`treasury_division_id`);
DROP INDEX `BankAccount_treasuryDivisionId_idx` ON `bank_accounts`;
-- RedefineIndex
CREATE INDEX `board_cards_column_id_position_idx` ON `board_cards`(`column_id`, `position`);
DROP INDEX `BoardCard_columnId_position_idx` ON `board_cards`;
-- RedefineIndex
CREATE INDEX `board_columns_board_id_position_idx` ON `board_columns`(`board_id`, `position`);
DROP INDEX `BoardColumn_boardId_position_idx` ON `board_columns`;
-- RedefineIndex
CREATE INDEX `board_comments_card_id_created_at_idx` ON `board_comments`(`card_id`, `created_at`);
DROP INDEX `BoardComment_cardId_createdAt_idx` ON `board_comments`;
-- RedefineIndex
CREATE INDEX `board_notes_board_id_pinned_idx` ON `board_notes`(`board_id`, `pinned`);
DROP INDEX `BoardNote_boardId_pinned_idx` ON `board_notes`;
-- RedefineIndex
CREATE UNIQUE INDEX `boards_division_id_key` ON `boards`(`division_id`);
DROP INDEX `Board_divisionId_key` ON `boards`;
-- RedefineIndex
CREATE INDEX `cash_transactions_treasury_division_id_idx` ON `cash_transactions`(`treasury_division_id`);
DROP INDEX `CashTransaction_treasuryDivisionId_idx` ON `cash_transactions`;
-- RedefineIndex
CREATE UNIQUE INDEX `channels_key_key` ON `channels`(`key`);
DROP INDEX `Channel_key_key` ON `channels`;
-- RedefineIndex
CREATE UNIQUE INDEX `division_grants_division_id_user_id_area_key` ON `division_grants`(`division_id`, `user_id`, `area`);
DROP INDEX `DivisionGrant_divisionId_userId_area_key` ON `division_grants`;
-- RedefineIndex
CREATE UNIQUE INDEX `divisions_period_id_slug_key` ON `divisions`(`period_id`, `slug`);
DROP INDEX `Division_periodId_slug_key` ON `divisions`;
-- RedefineIndex
CREATE UNIQUE INDEX `dues_bills_plan_id_user_id_period_label_key` ON `dues_bills`(`plan_id`, `user_id`, `period_label`);
DROP INDEX `DuesBill_planId_userId_periodLabel_key` ON `dues_bills`;
-- RedefineIndex
CREATE INDEX `dues_plan_members_user_id_idx` ON `dues_plan_members`(`user_id`);
DROP INDEX `DuesPlanMember_userId_idx` ON `dues_plan_members`;
-- RedefineIndex
CREATE INDEX `dues_plans_treasury_division_id_idx` ON `dues_plans`(`treasury_division_id`);
DROP INDEX `DuesPlan_treasuryDivisionId_idx` ON `dues_plans`;
-- RedefineIndex
CREATE INDEX `form_responses_form_id_created_at_idx` ON `form_responses`(`form_id`, `created_at`);
DROP INDEX `FormResponse_formId_createdAt_idx` ON `form_responses`;
-- RedefineIndex
CREATE INDEX `form_responses_form_id_user_id_idx` ON `form_responses`(`form_id`, `user_id`);
DROP INDEX `FormResponse_formId_userId_idx` ON `form_responses`;
-- RedefineIndex
CREATE UNIQUE INDEX `forms_slug_key` ON `forms`(`slug`);
DROP INDEX `Form_slug_key` ON `forms`;
-- RedefineIndex
CREATE UNIQUE INDEX `leave_requests_event_id_user_id_key` ON `leave_requests`(`event_id`, `user_id`);
DROP INDEX `LeaveRequest_eventId_userId_key` ON `leave_requests`;
-- RedefineIndex
CREATE UNIQUE INDEX `memberships_user_id_period_id_key` ON `memberships`(`user_id`, `period_id`);
DROP INDEX `Membership_userId_periodId_key` ON `memberships`;
-- RedefineIndex
CREATE INDEX `messages_channel_id_created_at_idx` ON `messages`(`channel_id`, `created_at`);
DROP INDEX `Message_channelId_createdAt_idx` ON `messages`;
-- RedefineIndex
CREATE INDEX `notifications_user_id_read_at_idx` ON `notifications`(`user_id`, `read_at`);
DROP INDEX `Notification_userId_readAt_idx` ON `notifications`;
-- RedefineIndex
CREATE UNIQUE INDEX `pages_slug_key` ON `pages`(`slug`);
DROP INDEX `Page_slug_key` ON `pages`;
-- RedefineIndex
CREATE INDEX `payments_treasury_division_id_idx` ON `payments`(`treasury_division_id`);
DROP INDEX `Payment_treasuryDivisionId_idx` ON `payments`;
-- RedefineIndex
CREATE UNIQUE INDEX `periods_name_key` ON `periods`(`name`);
DROP INDEX `Period_name_key` ON `periods`;
-- RedefineIndex
CREATE UNIQUE INDEX `permissions_key_key` ON `permissions`(`key`);
DROP INDEX `Permission_key_key` ON `permissions`;
-- RedefineIndex
CREATE INDEX `photobooth_templates_published_idx` ON `photobooth_templates`(`published`);
DROP INDEX `PhotoboothTemplate_published_idx` ON `photobooth_templates`;
-- RedefineIndex
CREATE INDEX `point_ledgers_period_id_user_id_idx` ON `point_ledgers`(`period_id`, `user_id`);
DROP INDEX `PointLedger_periodId_userId_idx` ON `point_ledgers`;
-- RedefineIndex
CREATE UNIQUE INDEX `point_rules_key_key` ON `point_rules`(`key`);
DROP INDEX `PointRule_key_key` ON `point_rules`;
-- RedefineIndex
CREATE UNIQUE INDEX `profile_tags_kind_name_key` ON `profile_tags`(`kind`, `name`);
DROP INDEX `ProfileTag_kind_name_key` ON `profile_tags`;
-- RedefineIndex
CREATE UNIQUE INDEX `refresh_tokens_token_hash_key` ON `refresh_tokens`(`token_hash`);
DROP INDEX `RefreshToken_tokenHash_key` ON `refresh_tokens`;
-- RedefineIndex
CREATE UNIQUE INDEX `roles_key_key` ON `roles`(`key`);
DROP INDEX `Role_key_key` ON `roles`;
-- RedefineIndex
CREATE UNIQUE INDEX `short_links_slug_key` ON `short_links`(`slug`);
DROP INDEX `ShortLink_slug_key` ON `short_links`;
-- RedefineIndex
CREATE UNIQUE INDEX `signatures_code_key` ON `signatures`(`code`);
DROP INDEX `Signature_code_key` ON `signatures`;
-- RedefineIndex
CREATE INDEX `signatures_signer_id_created_at_idx` ON `signatures`(`signer_id`, `created_at`);
DROP INDEX `Signature_signerId_createdAt_idx` ON `signatures`;
-- RedefineIndex
CREATE INDEX `slot_entries_group_id_created_at_idx` ON `slot_entries`(`group_id`, `created_at`);
DROP INDEX `SlotEntry_groupId_createdAt_idx` ON `slot_entries`;
-- RedefineIndex
CREATE UNIQUE INDEX `slot_entries_list_id_user_id_key` ON `slot_entries`(`list_id`, `user_id`);
DROP INDEX `SlotEntry_listId_userId_key` ON `slot_entries`;
-- RedefineIndex
CREATE INDEX `slot_groups_list_id_position_idx` ON `slot_groups`(`list_id`, `position`);
DROP INDEX `SlotGroup_listId_position_idx` ON `slot_groups`;
-- RedefineIndex
CREATE UNIQUE INDEX `slot_lists_slug_key` ON `slot_lists`(`slug`);
DROP INDEX `SlotList_slug_key` ON `slot_lists`;
-- RedefineIndex
CREATE UNIQUE INDEX `tags_slug_key` ON `tags`(`slug`);
DROP INDEX `Tag_slug_key` ON `tags`;
-- RedefineIndex
CREATE UNIQUE INDEX `uploads_key_key` ON `uploads`(`key`);
DROP INDEX `Upload_key_key` ON `uploads`;
-- RedefineIndex
CREATE UNIQUE INDEX `users_email_key` ON `users`(`email`);
DROP INDEX `User_email_key` ON `users`;
-- RedefineIndex
CREATE UNIQUE INDEX `users_nim_key` ON `users`(`nim`);
DROP INDEX `User_nim_key` ON `users`;
