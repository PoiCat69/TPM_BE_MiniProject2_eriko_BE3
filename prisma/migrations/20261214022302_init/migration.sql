-- CreateTable
CREATE TABLE `brands` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(50) NOT NULL,
    `name` VARCHAR(60) NOT NULL,
    `country` VARCHAR(60) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `brands_slug_key`(`slug`),
    UNIQUE INDEX `brands_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `televisions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `model` VARCHAR(60) NOT NULL,
    `brandId` INTEGER NOT NULL,
    `screenSize` INTEGER NOT NULL,
    `panelType` VARCHAR(20) NOT NULL,
    `resolution` VARCHAR(20) NOT NULL,
    `stock` INTEGER NOT NULL,
    `price` INTEGER NOT NULL,
    `rackLocation` VARCHAR(10) NOT NULL,
    `dateIn` DATE NOT NULL,
    `notes` VARCHAR(120) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `televisions_brandId_idx`(`brandId`),
    INDEX `televisions_rackLocation_idx`(`rackLocation`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `televisions` ADD CONSTRAINT `televisions_brandId_fkey` FOREIGN KEY (`brandId`) REFERENCES `brands`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
