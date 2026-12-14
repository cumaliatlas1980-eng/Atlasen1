-- ATLASEN canonical fresh-database baseline.
-- Generated from packages/database/prisma/schema.prisma using Prisma migrate diff.
-- Custom invariants below are maintained as reviewed SQL alongside the Prisma schema.
-- Existing incremental migrations remain in place and execute after this baseline.
-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('PENDING', 'ACTIVE', 'LOCKED', 'DISABLED');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'AWAITING_PAYMENT', 'PAID', 'CONFIRMED', 'PROCESSING', 'PREPARING', 'PACKED', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED', 'REFUND_PENDING', 'PARTIALLY_REFUNDED', 'REFUNDED', 'RETURNED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('CREATED', 'REQUIRES_ACTION', 'PROCESSING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'CANCELLED', 'PARTIALLY_REFUNDED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "InventoryMovementType" AS ENUM ('RECEIPT', 'RESERVATION', 'RELEASE', 'SALE', 'RETURN', 'ADJUSTMENT', 'TRANSFER_OUT', 'TRANSFER_IN', 'QUARANTINE', 'RELEASE_QUARANTINE');

-- CreateEnum
CREATE TYPE "ShipmentStatus" AS ENUM ('LABEL_CREATED', 'READY_FOR_PICKUP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'EXCEPTION', 'RETURNED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ReturnStatus" AS ENUM ('REQUESTED', 'APPROVED', 'REJECTED', 'LABEL_CREATED', 'IN_TRANSIT', 'RECEIVED', 'INSPECTED', 'REFUNDED', 'CLOSED');

-- CreateEnum
CREATE TYPE "PromotionStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'ACTIVE', 'PAUSED', 'EXPIRED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "GiftCardStatus" AS ENUM ('ACTIVE', 'DEPLETED', 'EXPIRED', 'REVOKED');

-- CreateEnum
CREATE TYPE "ReferralStatus" AS ENUM ('PENDING', 'QUALIFIED', 'REWARDED', 'REVOKED');

-- CreateEnum
CREATE TYPE "ConsentPurpose" AS ENUM ('NECESSARY', 'ANALYTICS', 'PERSONALIZATION', 'MARKETING');

-- CreateEnum
CREATE TYPE "ConsentAction" AS ENUM ('GRANTED', 'DENIED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "SupportStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'WAITING_CUSTOMER', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "ProductReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN');

-- CreateEnum
CREATE TYPE "AdminStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'DISABLED');

-- CreateEnum
CREATE TYPE "OutboxStatus" AS ENUM ('PENDING', 'PROCESSING', 'RETRY', 'COMPLETED', 'DEAD');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "passwordHash" VARCHAR(255),
    "status" "UserStatus" NOT NULL DEFAULT 'PENDING',
    "emailVerifiedAt" TIMESTAMP(3),
    "mfaEnabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(128) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "mfaVerifiedAt" TIMESTAMP(3),
    "userAgent" VARCHAR(512),
    "ipHash" VARCHAR(128),
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Customer" (
    "id" UUID NOT NULL,
    "userId" UUID,
    "email" VARCHAR(320) NOT NULL,
    "firstName" VARCHAR(100),
    "lastName" VARCHAR(100),
    "phone" VARCHAR(32),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomerAddress" (
    "id" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "label" VARCHAR(80),
    "firstName" VARCHAR(100) NOT NULL,
    "lastName" VARCHAR(100) NOT NULL,
    "phone" VARCHAR(32),
    "countryCode" VARCHAR(2) NOT NULL,
    "city" VARCHAR(120) NOT NULL,
    "district" VARCHAR(120),
    "postalCode" VARCHAR(24),
    "addressLine1" VARCHAR(255) NOT NULL,
    "addressLine2" VARCHAR(255),
    "taxNumber" VARCHAR(40),
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomerAddress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "name" VARCHAR(240) NOT NULL,
    "description" TEXT,
    "shortDescription" VARCHAR(500),
    "status" "ProductStatus" NOT NULL DEFAULT 'DRAFT',
    "productType" VARCHAR(80),
    "taxClassCode" VARCHAR(40),
    "materialSummary" VARCHAR(500),
    "careInstructions" TEXT,
    "fitProfileCode" VARCHAR(24),
    "stretchLevelCode" VARCHAR(16),
    "fabricWeightGsm" INTEGER,
    "fitNote" VARCHAR(800),
    "measurementMethodNote" VARCHAR(500),
    "measurementToleranceMm" INTEGER,
    "fitDataVerifiedAt" TIMESTAMP(3),
    "fitDataRevision" VARCHAR(40),
    "seoTitle" VARCHAR(180),
    "seoDescription" VARCHAR(320),
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductTranslation" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "name" VARCHAR(240) NOT NULL,
    "description" TEXT,
    "seoTitle" VARCHAR(180),
    "seoDescription" VARCHAR(320),

    CONSTRAINT "ProductTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductVariant" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "sku" VARCHAR(80) NOT NULL,
    "barcode" VARCHAR(80),
    "optionData" JSONB NOT NULL,
    "weightGrams" INTEGER,
    "garmentMeasurements" JSONB,
    "status" "ProductStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketPrice" (
    "id" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "marketCode" VARCHAR(8) NOT NULL,
    "currency" VARCHAR(3) NOT NULL,
    "amountMinor" BIGINT NOT NULL,
    "compareAtMinor" BIGINT,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketPrice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketShippingRate" (
    "id" UUID NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "marketCode" VARCHAR(8) NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "regionCode" VARCHAR(80),
    "postalCodePrefix" VARCHAR(24),
    "currency" VARCHAR(3) NOT NULL,
    "carrierCode" VARCHAR(80),
    "serviceCode" VARCHAR(80) NOT NULL,
    "taxClassCode" VARCHAR(40) NOT NULL,
    "feeMinor" BIGINT NOT NULL,
    "freeShippingThresholdMinor" BIGINT,
    "minimumSubtotalMinor" BIGINT NOT NULL DEFAULT 0,
    "maximumSubtotalMinor" BIGINT,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketShippingRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketTaxRule" (
    "id" UUID NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "marketCode" VARCHAR(8) NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,
    "regionCode" VARCHAR(80),
    "postalCodePrefix" VARCHAR(24),
    "taxClassCode" VARCHAR(40) NOT NULL,
    "rateBasisPoints" INTEGER NOT NULL,
    "isInclusive" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketTaxRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "parentId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductCategory" (
    "productId" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductCategory_pkey" PRIMARY KEY ("productId","categoryId")
);

-- CreateTable
CREATE TABLE "Collection" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "name" VARCHAR(180) NOT NULL,
    "description" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Collection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollectionProduct" (
    "collectionId" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CollectionProduct_pkey" PRIMARY KEY ("collectionId","productId")
);

-- CreateTable
CREATE TABLE "ProductMedia" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "variantId" UUID,
    "storageKey" VARCHAR(512) NOT NULL,
    "mediaType" VARCHAR(24) NOT NULL,
    "altText" VARCHAR(240),
    "position" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Warehouse" (
    "id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "countryCode" VARCHAR(2) NOT NULL,

    CONSTRAINT "Warehouse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventoryBalance" (
    "id" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "warehouseId" UUID NOT NULL,
    "onHand" INTEGER NOT NULL DEFAULT 0,
    "reserved" INTEGER NOT NULL DEFAULT 0,
    "quarantined" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InventoryBalance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventoryMovement" (
    "id" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "warehouseId" UUID NOT NULL,
    "movementType" "InventoryMovementType" NOT NULL,
    "onHandDelta" INTEGER NOT NULL DEFAULT 0,
    "reservedDelta" INTEGER NOT NULL DEFAULT 0,
    "quarantinedDelta" INTEGER NOT NULL DEFAULT 0,
    "referenceType" VARCHAR(60),
    "referenceId" VARCHAR(120),
    "idempotencyKey" VARCHAR(120) NOT NULL,
    "requestFingerprint" VARCHAR(64) NOT NULL,
    "note" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InventoryMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cart" (
    "id" UUID NOT NULL,
    "customerId" UUID,
    "anonymousId" VARCHAR(64),
    "currency" VARCHAR(3) NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CartItem" (
    "id" UUID NOT NULL,
    "cartId" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CartItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" UUID NOT NULL,
    "orderNumber" VARCHAR(40) NOT NULL,
    "customerId" UUID,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "currency" VARCHAR(3) NOT NULL,
    "subtotalMinor" BIGINT NOT NULL,
    "discountMinor" BIGINT NOT NULL DEFAULT 0,
    "shippingMinor" BIGINT NOT NULL DEFAULT 0,
    "taxMinor" BIGINT NOT NULL DEFAULT 0,
    "totalMinor" BIGINT NOT NULL,
    "shippingSnapshot" JSONB NOT NULL,
    "billingSnapshot" JSONB NOT NULL,
    "customerNote" VARCHAR(1000),
    "reservationExpiresAt" TIMESTAMP(3),
    "checkoutIdempotencyKey" VARCHAR(120),
    "checkoutRequestFingerprint" VARCHAR(64),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" UUID NOT NULL,
    "orderId" UUID NOT NULL,
    "variantId" UUID,
    "skuSnapshot" VARCHAR(80) NOT NULL,
    "nameSnapshot" VARCHAR(240) NOT NULL,
    "optionSnapshot" JSONB NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitAmountMinor" BIGINT NOT NULL,
    "lineAmountMinor" BIGINT NOT NULL,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" UUID NOT NULL,
    "orderId" UUID NOT NULL,
    "provider" VARCHAR(40) NOT NULL,
    "providerReference" VARCHAR(160),
    "status" "PaymentStatus" NOT NULL DEFAULT 'CREATED',
    "currency" VARCHAR(3) NOT NULL,
    "amountMinor" BIGINT NOT NULL,
    "idempotencyKey" VARCHAR(120) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentAttempt" (
    "id" UUID NOT NULL,
    "paymentId" UUID NOT NULL,
    "providerReference" VARCHAR(160),
    "status" "PaymentStatus" NOT NULL,
    "failureCode" VARCHAR(80),
    "failureMessage" VARCHAR(500),
    "rawResponse" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PaymentAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentEvent" (
    "id" UUID NOT NULL,
    "paymentId" UUID NOT NULL,
    "providerEventId" VARCHAR(160) NOT NULL,
    "eventType" VARCHAR(100) NOT NULL,
    "payloadHash" VARCHAR(128) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "PaymentEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Shipment" (
    "id" UUID NOT NULL,
    "orderId" UUID NOT NULL,
    "carrier" VARCHAR(80) NOT NULL,
    "trackingNumber" VARCHAR(120),
    "trackingUrl" VARCHAR(512),
    "status" "ShipmentStatus" NOT NULL DEFAULT 'READY_FOR_PICKUP',
    "labelStorageKey" VARCHAR(512),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Shipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShipmentItem" (
    "id" UUID NOT NULL,
    "shipmentId" UUID NOT NULL,
    "orderItemId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShipmentItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShipmentEvent" (
    "id" UUID NOT NULL,
    "shipmentId" UUID NOT NULL,
    "eventCode" VARCHAR(100) NOT NULL,
    "description" VARCHAR(500),
    "occurredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShipmentEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReturnRequest" (
    "id" UUID NOT NULL,
    "orderId" UUID NOT NULL,
    "status" "ReturnStatus" NOT NULL DEFAULT 'REQUESTED',
    "reasonCode" VARCHAR(80) NOT NULL,
    "customerNote" VARCHAR(1000),
    "resolutionPreference" VARCHAR(32),
    "requestIdempotencyKey" VARCHAR(120),
    "requestFingerprint" VARCHAR(64),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReturnRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReturnEvent" (
    "id" UUID NOT NULL,
    "returnRequestId" UUID NOT NULL,
    "eventCode" VARCHAR(80) NOT NULL,
    "customerVisible" BOOLEAN NOT NULL DEFAULT false,
    "customerMessage" VARCHAR(500),
    "actorId" VARCHAR(120),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReturnEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReturnItem" (
    "id" UUID NOT NULL,
    "returnRequestId" UUID NOT NULL,
    "orderItemId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "condition" VARCHAR(80),
    "reasonCode" VARCHAR(80),
    "conditionCode" VARCHAR(40),
    "customerNote" VARCHAR(500),

    CONSTRAINT "ReturnItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Promotion" (
    "id" UUID NOT NULL,
    "name" VARCHAR(180) NOT NULL,
    "status" "PromotionStatus" NOT NULL DEFAULT 'DRAFT',
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "discountBps" INTEGER,
    "fixedAmountMinor" BIGINT,
    "currency" VARCHAR(3),
    "budgetMinor" BIGINT,
    "spentMinor" BIGINT NOT NULL DEFAULT 0,
    "stackable" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Promotion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Coupon" (
    "id" UUID NOT NULL,
    "promotionId" UUID NOT NULL,
    "codeHash" VARCHAR(128) NOT NULL,
    "maxUses" INTEGER,
    "uses" INTEGER NOT NULL DEFAULT 0,
    "maxUsesPerUser" INTEGER,
    "minimumMinor" BIGINT,
    "currency" VARCHAR(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Coupon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CouponRedemption" (
    "id" UUID NOT NULL,
    "couponId" UUID NOT NULL,
    "customerId" UUID,
    "orderId" UUID NOT NULL,
    "discountMinor" BIGINT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CouponRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GiftCard" (
    "id" UUID NOT NULL,
    "codeHash" VARCHAR(128) NOT NULL,
    "initialMinor" BIGINT NOT NULL,
    "balanceMinor" BIGINT NOT NULL,
    "currency" VARCHAR(3) NOT NULL,
    "status" "GiftCardStatus" NOT NULL DEFAULT 'ACTIVE',
    "recipientEmail" VARCHAR(320),
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GiftCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GiftCardTransaction" (
    "id" UUID NOT NULL,
    "giftCardId" UUID NOT NULL,
    "deltaMinor" BIGINT NOT NULL,
    "orderId" UUID,
    "idempotencyKey" VARCHAR(120) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GiftCardTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralCode" (
    "id" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "codeHash" VARCHAR(128) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReferralCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralRedemption" (
    "id" UUID NOT NULL,
    "referralCodeId" UUID NOT NULL,
    "referredEmailHash" VARCHAR(128) NOT NULL,
    "orderId" UUID,
    "status" "ReferralStatus" NOT NULL DEFAULT 'PENDING',
    "brandCostMinor" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReferralRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipTier" (
    "id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "annualSpendMinor" BIGINT NOT NULL DEFAULT 0,
    "benefits" JSONB NOT NULL,

    CONSTRAINT "MembershipTier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomerMembership" (
    "id" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "tierId" UUID NOT NULL,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validUntil" TIMESTAMP(3),

    CONSTRAINT "CustomerMembership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Wishlist" (
    "id" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL DEFAULT 'Wishlist',
    "isDefault" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Wishlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WishlistItem" (
    "id" UUID NOT NULL,
    "wishlistId" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WishlistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminRole" (
    "id" UUID NOT NULL,
    "code" VARCHAR(60) NOT NULL,
    "name" VARCHAR(120) NOT NULL,

    CONSTRAINT "AdminRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "status" "AdminStatus" NOT NULL DEFAULT 'ACTIVE',
    "mfaEnrolledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminUserRole" (
    "adminUserId" UUID NOT NULL,
    "roleId" UUID NOT NULL,

    CONSTRAINT "AdminUserRole_pkey" PRIMARY KEY ("adminUserId","roleId")
);

-- CreateTable
CREATE TABLE "RolePermission" (
    "roleId" UUID NOT NULL,
    "permission" VARCHAR(120) NOT NULL,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("roleId","permission")
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" UUID NOT NULL,
    "actorId" UUID,
    "action" VARCHAR(120) NOT NULL,
    "resource" VARCHAR(120) NOT NULL,
    "resourceId" VARCHAR(120),
    "requestId" VARCHAR(120),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebhookEvent" (
    "id" UUID NOT NULL,
    "provider" VARCHAR(60) NOT NULL,
    "providerEventId" VARCHAR(180) NOT NULL,
    "eventType" VARCHAR(100) NOT NULL,
    "payloadHash" VARCHAR(128) NOT NULL,
    "status" VARCHAR(40) NOT NULL DEFAULT 'RECEIVED',
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "WebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsentRecord" (
    "id" UUID NOT NULL,
    "subjectId" UUID,
    "purpose" "ConsentPurpose" NOT NULL,
    "action" "ConsentAction" NOT NULL,
    "policyVersion" VARCHAR(40) NOT NULL,
    "source" VARCHAR(80) NOT NULL,
    "ipHash" VARCHAR(128),
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConsentRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CMSPage" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "title" VARCHAR(240) NOT NULL,
    "content" JSONB NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CMSPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutboxEvent" (
    "id" UUID NOT NULL,
    "topic" VARCHAR(160) NOT NULL,
    "aggregateType" VARCHAR(100) NOT NULL,
    "aggregateId" VARCHAR(120) NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "OutboxStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 12,
    "availableAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lockedAt" TIMESTAMP(3),
    "lockedBy" VARCHAR(120),
    "lastError" VARCHAR(1000),
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OutboxEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductReview" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "orderItemId" UUID NOT NULL,
    "rating" SMALLINT NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "body" TEXT NOT NULL,
    "status" "ProductReviewStatus" NOT NULL DEFAULT 'PENDING',
    "verifiedPurchase" BOOLEAN NOT NULL DEFAULT false,
    "moderationNote" VARCHAR(500),
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "id" UUID NOT NULL,
    "customerId" UUID NOT NULL,
    "subject" VARCHAR(240) NOT NULL,
    "status" "SupportStatus" NOT NULL DEFAULT 'OPEN',
    "priority" INTEGER NOT NULL DEFAULT 3,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupportTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportMessage" (
    "id" UUID NOT NULL,
    "ticketId" UUID NOT NULL,
    "authorType" VARCHAR(24) NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupportMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_status_createdAt_idx" ON "User"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_expiresAt_idx" ON "Session"("userId", "expiresAt");

-- CreateIndex
CREATE INDEX "Session_userId_mfaVerifiedAt_idx" ON "Session"("userId", "mfaVerifiedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_userId_key" ON "Customer"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_email_key" ON "Customer"("email");

-- CreateIndex
CREATE INDEX "Customer_createdAt_idx" ON "Customer"("createdAt");

-- CreateIndex
CREATE INDEX "CustomerAddress_customerId_isDefault_idx" ON "CustomerAddress"("customerId", "isDefault");

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE INDEX "Product_status_publishedAt_idx" ON "Product"("status", "publishedAt");

-- CreateIndex
CREATE INDEX "Product_taxClassCode_status_idx" ON "Product"("taxClassCode", "status");

-- CreateIndex
CREATE INDEX "Product_name_idx" ON "Product"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ProductTranslation_productId_locale_key" ON "ProductTranslation"("productId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_sku_key" ON "ProductVariant"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_barcode_key" ON "ProductVariant"("barcode");

-- CreateIndex
CREATE INDEX "ProductVariant_productId_status_idx" ON "ProductVariant"("productId", "status");

-- CreateIndex
CREATE INDEX "MarketPrice_variantId_marketCode_currency_validFrom_idx" ON "MarketPrice"("variantId", "marketCode", "currency", "validFrom");

-- CreateIndex
CREATE INDEX "MarketShippingRate_marketCode_countryCode_currency_isActive_idx" ON "MarketShippingRate"("marketCode", "countryCode", "currency", "isActive", "validFrom");

-- CreateIndex
CREATE INDEX "MarketShippingRate_marketCode_countryCode_regionCode_postal_idx" ON "MarketShippingRate"("marketCode", "countryCode", "regionCode", "postalCodePrefix", "priority");

-- CreateIndex
CREATE INDEX "MarketTaxRule_marketCode_countryCode_taxClassCode_isActive__idx" ON "MarketTaxRule"("marketCode", "countryCode", "taxClassCode", "isActive", "validFrom");

-- CreateIndex
CREATE INDEX "MarketTaxRule_marketCode_countryCode_regionCode_postalCodeP_idx" ON "MarketTaxRule"("marketCode", "countryCode", "regionCode", "postalCodePrefix", "priority");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "ProductCategory_categoryId_position_idx" ON "ProductCategory"("categoryId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "Collection_slug_key" ON "Collection"("slug");

-- CreateIndex
CREATE INDEX "CollectionProduct_collectionId_position_idx" ON "CollectionProduct"("collectionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "ProductMedia_storageKey_key" ON "ProductMedia"("storageKey");

-- CreateIndex
CREATE INDEX "ProductMedia_productId_position_idx" ON "ProductMedia"("productId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "Warehouse_code_key" ON "Warehouse"("code");

-- CreateIndex
CREATE INDEX "InventoryBalance_warehouseId_updatedAt_idx" ON "InventoryBalance"("warehouseId", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "InventoryBalance_variantId_warehouseId_key" ON "InventoryBalance"("variantId", "warehouseId");

-- CreateIndex
CREATE UNIQUE INDEX "InventoryMovement_idempotencyKey_key" ON "InventoryMovement"("idempotencyKey");

-- CreateIndex
CREATE INDEX "InventoryMovement_variantId_warehouseId_createdAt_idx" ON "InventoryMovement"("variantId", "warehouseId", "createdAt");

-- CreateIndex
CREATE INDEX "InventoryMovement_variantId_warehouseId_referenceType_refer_idx" ON "InventoryMovement"("variantId", "warehouseId", "referenceType", "referenceId", "createdAt");

-- CreateIndex
CREATE INDEX "InventoryMovement_referenceType_referenceId_idx" ON "InventoryMovement"("referenceType", "referenceId");

-- CreateIndex
CREATE UNIQUE INDEX "Cart_anonymousId_key" ON "Cart"("anonymousId");

-- CreateIndex
CREATE INDEX "Cart_customerId_updatedAt_idx" ON "Cart"("customerId", "updatedAt");

-- CreateIndex
CREATE INDEX "Cart_expiresAt_idx" ON "Cart"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "CartItem_cartId_variantId_key" ON "CartItem"("cartId", "variantId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Order_checkoutIdempotencyKey_key" ON "Order"("checkoutIdempotencyKey");

-- CreateIndex
CREATE INDEX "Order_customerId_createdAt_idx" ON "Order"("customerId", "createdAt");

-- CreateIndex
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Order_reservationExpiresAt_status_idx" ON "Order"("reservationExpiresAt", "status");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_idempotencyKey_key" ON "Payment"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Payment_orderId_createdAt_idx" ON "Payment"("orderId", "createdAt");

-- CreateIndex
CREATE INDEX "Payment_provider_providerReference_idx" ON "Payment"("provider", "providerReference");

-- CreateIndex
CREATE INDEX "PaymentAttempt_paymentId_createdAt_idx" ON "PaymentAttempt"("paymentId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentEvent_providerEventId_key" ON "PaymentEvent"("providerEventId");

-- CreateIndex
CREATE INDEX "PaymentEvent_paymentId_receivedAt_idx" ON "PaymentEvent"("paymentId", "receivedAt");

-- CreateIndex
CREATE INDEX "Shipment_orderId_createdAt_idx" ON "Shipment"("orderId", "createdAt");

-- CreateIndex
CREATE INDEX "Shipment_carrier_trackingNumber_idx" ON "Shipment"("carrier", "trackingNumber");

-- CreateIndex
CREATE INDEX "ShipmentItem_orderItemId_idx" ON "ShipmentItem"("orderItemId");

-- CreateIndex
CREATE UNIQUE INDEX "ShipmentItem_shipmentId_orderItemId_key" ON "ShipmentItem"("shipmentId", "orderItemId");

-- CreateIndex
CREATE INDEX "ShipmentEvent_shipmentId_createdAt_idx" ON "ShipmentEvent"("shipmentId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ReturnRequest_requestIdempotencyKey_key" ON "ReturnRequest"("requestIdempotencyKey");

-- CreateIndex
CREATE INDEX "ReturnRequest_orderId_status_idx" ON "ReturnRequest"("orderId", "status");

-- CreateIndex
CREATE INDEX "ReturnRequest_createdAt_idx" ON "ReturnRequest"("createdAt");

-- CreateIndex
CREATE INDEX "ReturnEvent_returnRequestId_createdAt_idx" ON "ReturnEvent"("returnRequestId", "createdAt");

-- CreateIndex
CREATE INDEX "ReturnEvent_customerVisible_createdAt_idx" ON "ReturnEvent"("customerVisible", "createdAt");

-- CreateIndex
CREATE INDEX "ReturnItem_returnRequestId_idx" ON "ReturnItem"("returnRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "Coupon_codeHash_key" ON "Coupon"("codeHash");

-- CreateIndex
CREATE INDEX "Coupon_promotionId_idx" ON "Coupon"("promotionId");

-- CreateIndex
CREATE INDEX "CouponRedemption_customerId_createdAt_idx" ON "CouponRedemption"("customerId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "GiftCard_codeHash_key" ON "GiftCard"("codeHash");

-- CreateIndex
CREATE INDEX "GiftCard_status_expiresAt_idx" ON "GiftCard"("status", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "GiftCardTransaction_idempotencyKey_key" ON "GiftCardTransaction"("idempotencyKey");

-- CreateIndex
CREATE INDEX "GiftCardTransaction_giftCardId_createdAt_idx" ON "GiftCardTransaction"("giftCardId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ReferralCode_codeHash_key" ON "ReferralCode"("codeHash");

-- CreateIndex
CREATE INDEX "ReferralCode_customerId_idx" ON "ReferralCode"("customerId");

-- CreateIndex
CREATE INDEX "ReferralRedemption_status_createdAt_idx" ON "ReferralRedemption"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ReferralRedemption_referralCodeId_referredEmailHash_key" ON "ReferralRedemption"("referralCodeId", "referredEmailHash");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipTier_code_key" ON "MembershipTier"("code");

-- CreateIndex
CREATE UNIQUE INDEX "CustomerMembership_customerId_key" ON "CustomerMembership"("customerId");

-- CreateIndex
CREATE INDEX "CustomerMembership_tierId_validUntil_idx" ON "CustomerMembership"("tierId", "validUntil");

-- CreateIndex
CREATE INDEX "Wishlist_customerId_isDefault_idx" ON "Wishlist"("customerId", "isDefault");

-- CreateIndex
CREATE UNIQUE INDEX "WishlistItem_wishlistId_variantId_key" ON "WishlistItem"("wishlistId", "variantId");

-- CreateIndex
CREATE UNIQUE INDEX "AdminRole_code_key" ON "AdminRole"("code");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_userId_key" ON "AdminUser"("userId");

-- CreateIndex
CREATE INDEX "AuditEvent_resource_resourceId_createdAt_idx" ON "AuditEvent"("resource", "resourceId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditEvent_actorId_createdAt_idx" ON "AuditEvent"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "WebhookEvent_status_receivedAt_idx" ON "WebhookEvent"("status", "receivedAt");

-- CreateIndex
CREATE UNIQUE INDEX "WebhookEvent_provider_providerEventId_key" ON "WebhookEvent"("provider", "providerEventId");

-- CreateIndex
CREATE INDEX "ConsentRecord_subjectId_purpose_occurredAt_idx" ON "ConsentRecord"("subjectId", "purpose", "occurredAt");

-- CreateIndex
CREATE INDEX "CMSPage_isPublished_publishedAt_idx" ON "CMSPage"("isPublished", "publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CMSPage_slug_locale_key" ON "CMSPage"("slug", "locale");

-- CreateIndex
CREATE INDEX "OutboxEvent_status_availableAt_createdAt_idx" ON "OutboxEvent"("status", "availableAt", "createdAt");

-- CreateIndex
CREATE INDEX "OutboxEvent_aggregateType_aggregateId_createdAt_idx" ON "OutboxEvent"("aggregateType", "aggregateId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProductReview_orderItemId_key" ON "ProductReview"("orderItemId");

-- CreateIndex
CREATE INDEX "ProductReview_productId_status_verifiedPurchase_createdAt_idx" ON "ProductReview"("productId", "status", "verifiedPurchase", "createdAt");

-- CreateIndex
CREATE INDEX "ProductReview_customerId_createdAt_idx" ON "ProductReview"("customerId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProductReview_customerId_productId_key" ON "ProductReview"("customerId", "productId");

-- CreateIndex
CREATE INDEX "SupportTicket_status_priority_updatedAt_idx" ON "SupportTicket"("status", "priority", "updatedAt");

-- CreateIndex
CREATE INDEX "SupportMessage_ticketId_createdAt_idx" ON "SupportMessage"("ticketId", "createdAt");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerAddress" ADD CONSTRAINT "CustomerAddress_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductTranslation" ADD CONSTRAINT "ProductTranslation_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketPrice" ADD CONSTRAINT "MarketPrice_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductCategory" ADD CONSTRAINT "ProductCategory_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductCategory" ADD CONSTRAINT "ProductCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionProduct" ADD CONSTRAINT "CollectionProduct_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionProduct" ADD CONSTRAINT "CollectionProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductMedia" ADD CONSTRAINT "ProductMedia_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductMedia" ADD CONSTRAINT "ProductMedia_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryBalance" ADD CONSTRAINT "InventoryBalance_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryBalance" ADD CONSTRAINT "InventoryBalance_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryMovement" ADD CONSTRAINT "InventoryMovement_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryMovement" ADD CONSTRAINT "InventoryMovement_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentAttempt" ADD CONSTRAINT "PaymentAttempt_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentEvent" ADD CONSTRAINT "PaymentEvent_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShipmentItem" ADD CONSTRAINT "ShipmentItem_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShipmentItem" ADD CONSTRAINT "ShipmentItem_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShipmentEvent" ADD CONSTRAINT "ShipmentEvent_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnRequest" ADD CONSTRAINT "ReturnRequest_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnEvent" ADD CONSTRAINT "ReturnEvent_returnRequestId_fkey" FOREIGN KEY ("returnRequestId") REFERENCES "ReturnRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnItem" ADD CONSTRAINT "ReturnItem_returnRequestId_fkey" FOREIGN KEY ("returnRequestId") REFERENCES "ReturnRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnItem" ADD CONSTRAINT "ReturnItem_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Coupon" ADD CONSTRAINT "Coupon_promotionId_fkey" FOREIGN KEY ("promotionId") REFERENCES "Promotion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CouponRedemption" ADD CONSTRAINT "CouponRedemption_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "Coupon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GiftCardTransaction" ADD CONSTRAINT "GiftCardTransaction_giftCardId_fkey" FOREIGN KEY ("giftCardId") REFERENCES "GiftCard"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralCode" ADD CONSTRAINT "ReferralCode_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralRedemption" ADD CONSTRAINT "ReferralRedemption_referralCodeId_fkey" FOREIGN KEY ("referralCodeId") REFERENCES "ReferralCode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerMembership" ADD CONSTRAINT "CustomerMembership_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerMembership" ADD CONSTRAINT "CustomerMembership_tierId_fkey" FOREIGN KEY ("tierId") REFERENCES "MembershipTier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Wishlist" ADD CONSTRAINT "Wishlist_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_wishlistId_fkey" FOREIGN KEY ("wishlistId") REFERENCES "Wishlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminUser" ADD CONSTRAINT "AdminUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminUserRole" ADD CONSTRAINT "AdminUserRole_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminUserRole" ADD CONSTRAINT "AdminUserRole_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "AdminRole"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "AdminRole"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductReview" ADD CONSTRAINT "ProductReview_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductReview" ADD CONSTRAINT "ProductReview_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProductReview" ADD CONSTRAINT "ProductReview_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportTicket" ADD CONSTRAINT "SupportTicket_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportMessage" ADD CONSTRAINT "SupportMessage_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "SupportTicket"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Reviewed PostgreSQL domain constraints and ledger invariants.
-- Apply only after the Prisma-generated base schema exists.
-- Review constraint names against the generated migration before production use.

BEGIN;

ALTER TABLE "InventoryBalance"
  ADD CONSTRAINT "InventoryBalance_nonnegative_chk"
  CHECK ("onHand" >= 0 AND "reserved" >= 0 AND "quarantined" >= 0),
  ADD CONSTRAINT "InventoryBalance_available_chk"
  CHECK ("reserved" + "quarantined" <= "onHand");

ALTER TABLE "InventoryMovement"
  ADD CONSTRAINT "InventoryMovement_nonzero_delta_chk"
  CHECK ("onHandDelta" <> 0 OR "reservedDelta" <> 0 OR "quarantinedDelta" <> 0);

ALTER TABLE "MarketPrice"
  ADD CONSTRAINT "MarketPrice_amount_nonnegative_chk"
  CHECK ("amountMinor" >= 0 AND ("compareAtMinor" IS NULL OR "compareAtMinor" >= 0)),
  ADD CONSTRAINT "MarketPrice_validity_window_chk"
  CHECK ("validUntil" IS NULL OR "validUntil" > "validFrom");

ALTER TABLE "CartItem"
  ADD CONSTRAINT "CartItem_quantity_positive_chk"
  CHECK ("quantity" BETWEEN 1 AND 10);

ALTER TABLE "Order"
  ADD CONSTRAINT "Order_amounts_nonnegative_chk"
  CHECK (
    "subtotalMinor" >= 0 AND "discountMinor" >= 0 AND
    "shippingMinor" >= 0 AND "taxMinor" >= 0 AND "totalMinor" >= 0
  ),
  ADD CONSTRAINT "Order_discount_within_subtotal_chk"
  CHECK ("discountMinor" <= "subtotalMinor"),
  ADD CONSTRAINT "Order_total_reconciles_chk"
  CHECK ("totalMinor" = "subtotalMinor" - "discountMinor" + "shippingMinor" + "taxMinor");

ALTER TABLE "OrderItem"
  ADD CONSTRAINT "OrderItem_quantity_positive_chk"
  CHECK ("quantity" > 0),
  ADD CONSTRAINT "OrderItem_amounts_nonnegative_chk"
  CHECK ("unitAmountMinor" >= 0 AND "lineAmountMinor" >= 0);

ALTER TABLE "Payment"
  ADD CONSTRAINT "Payment_amount_nonnegative_chk"
  CHECK ("amountMinor" >= 0);

ALTER TABLE "GiftCard"
  ADD CONSTRAINT "GiftCard_balance_bounds_chk"
  CHECK ("initialMinor" >= 0 AND "balanceMinor" >= 0 AND "balanceMinor" <= "initialMinor");

ALTER TABLE "Coupon"
  ADD CONSTRAINT "Coupon_usage_bounds_chk"
  CHECK ("uses" >= 0 AND ("maxUses" IS NULL OR ("maxUses" >= 0 AND "uses" <= "maxUses")) AND ("maxUsesPerUser" IS NULL OR "maxUsesPerUser" >= 0));

ALTER TABLE "Promotion"
  ADD CONSTRAINT "Promotion_spent_nonnegative_chk"
  CHECK ("spentMinor" >= 0 AND ("budgetMinor" IS NULL OR "budgetMinor" >= 0)),
  ADD CONSTRAINT "Promotion_discount_bps_bounds_chk"
  CHECK ("discountBps" IS NULL OR ("discountBps" >= 0 AND "discountBps" <= 10000));

ALTER TABLE "ReturnItem"
  ADD CONSTRAINT "ReturnItem_quantity_positive_chk"
  CHECK ("quantity" > 0);

ALTER TABLE "SupportTicket"
  ADD CONSTRAINT "SupportTicket_priority_bounds_chk"
  CHECK ("priority" BETWEEN 1 AND 5);

COMMIT;


-- Shipment-line quantities must be positive in the canonical fresh baseline.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ShipmentItem_quantity_positive_chk' AND conrelid = '"ShipmentItem"'::regclass) THEN
    ALTER TABLE "ShipmentItem" ADD CONSTRAINT "ShipmentItem_quantity_positive_chk" CHECK ("quantity" > 0);
  END IF;
END $$;

-- Transactional outbox controls (apply after the reviewed Prisma baseline migration).
ALTER TABLE "OutboxEvent"
  ADD CONSTRAINT "OutboxEvent_attempts_bounds_check"
  CHECK ("attempts" >= 0 AND "maxAttempts" BETWEEN 1 AND 50 AND "attempts" <= "maxAttempts");

ALTER TABLE "OutboxEvent"
  ADD CONSTRAINT "OutboxEvent_lease_consistency_check"
  CHECK (("status" = 'PROCESSING' AND "lockedAt" IS NOT NULL AND "lockedBy" IS NOT NULL)
      OR ("status" <> 'PROCESSING' AND "lockedAt" IS NULL AND "lockedBy" IS NULL));

-- Market-specific shipping and tax rules must remain non-negative and time-valid.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_fee_nonnegative' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_fee_nonnegative" CHECK ("feeMinor" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_threshold_nonnegative' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_threshold_nonnegative" CHECK ("freeShippingThresholdMinor" IS NULL OR "freeShippingThresholdMinor" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_min_nonnegative' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_min_nonnegative" CHECK ("minimumSubtotalMinor" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_max_valid' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_max_valid" CHECK ("maximumSubtotalMinor" IS NULL OR "maximumSubtotalMinor" >= "minimumSubtotalMinor");
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_validity' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_validity" CHECK ("validUntil" IS NULL OR "validUntil" > "validFrom");
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketShippingRate_priority_nonnegative' AND conrelid = '"MarketShippingRate"'::regclass) THEN
    ALTER TABLE "MarketShippingRate" ADD CONSTRAINT "MarketShippingRate_priority_nonnegative" CHECK ("priority" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketTaxRule_rate_valid' AND conrelid = '"MarketTaxRule"'::regclass) THEN
    ALTER TABLE "MarketTaxRule" ADD CONSTRAINT "MarketTaxRule_rate_valid" CHECK ("rateBasisPoints" BETWEEN 0 AND 100000);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketTaxRule_validity' AND conrelid = '"MarketTaxRule"'::regclass) THEN
    ALTER TABLE "MarketTaxRule" ADD CONSTRAINT "MarketTaxRule_validity" CHECK ("validUntil" IS NULL OR "validUntil" > "validFrom");
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'MarketTaxRule_priority_nonnegative' AND conrelid = '"MarketTaxRule"'::regclass) THEN
    ALTER TABLE "MarketTaxRule" ADD CONSTRAINT "MarketTaxRule_priority_nonnegative" CHECK ("priority" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Order_checkout_idempotency_pair_chk' AND conrelid = '"Order"'::regclass) THEN
    ALTER TABLE "Order" ADD CONSTRAINT "Order_checkout_idempotency_pair_chk" CHECK (("checkoutIdempotencyKey" IS NULL AND "checkoutRequestFingerprint" IS NULL) OR ("checkoutIdempotencyKey" IS NOT NULL AND "checkoutRequestFingerprint" ~ '^[0-9a-f]{64}$' AND length("checkoutIdempotencyKey") BETWEEN 8 AND 120));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ProductReview_rating_check' AND conrelid = '"ProductReview"'::regclass) THEN
    ALTER TABLE "ProductReview" ADD CONSTRAINT "ProductReview_rating_check" CHECK ("rating" BETWEEN 1 AND 5);
  END IF;
END $$;

-- Default-wishlist uniqueness invariant.
-- Partial unique index: a customer may have only one default wishlist.
-- Preflight intentionally aborts rather than deleting or merging customer data.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "Wishlist"
    WHERE "isDefault" = TRUE
    GROUP BY "customerId"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Duplicate default wishlists exist; reconcile them before creating the unique index';
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "Wishlist_one_default_per_customer_idx"
  ON "Wishlist" ("customerId")
  WHERE "isDefault" = TRUE;

-- PII-minimized return analytics views.
-- Lifetime return-demand analytics without customer PII or customer free-text.
-- Requested units are not the same as physically received/refunded units; the names below say so.
CREATE OR REPLACE VIEW "ReturnRequestedRateBySku" AS
WITH delivered AS (
  SELECT oi."skuSnapshot", oi."variantId", SUM(si."quantity")::BIGINT AS "deliveredUnits"
  FROM "ShipmentItem" si
  JOIN "Shipment" s ON s."id" = si."shipmentId"
  JOIN "OrderItem" oi ON oi."id" = si."orderItemId"
  WHERE s."status" = 'DELIVERED'
  GROUP BY oi."skuSnapshot", oi."variantId"
), requested AS (
  SELECT oi."skuSnapshot", oi."variantId", SUM(ri."quantity")::BIGINT AS "requestedUnits"
  FROM "ReturnItem" ri
  JOIN "ReturnRequest" rr ON rr."id" = ri."returnRequestId"
  JOIN "OrderItem" oi ON oi."id" = ri."orderItemId"
  WHERE rr."status" <> 'REJECTED'
  GROUP BY oi."skuSnapshot", oi."variantId"
), received AS (
  SELECT oi."skuSnapshot", oi."variantId", SUM(ri."quantity")::BIGINT AS "receivedOrInspectedUnits"
  FROM "ReturnItem" ri
  JOIN "ReturnRequest" rr ON rr."id" = ri."returnRequestId"
  JOIN "OrderItem" oi ON oi."id" = ri."orderItemId"
  WHERE rr."status" IN ('RECEIVED', 'INSPECTED', 'REFUNDED')
  GROUP BY oi."skuSnapshot", oi."variantId"
)
SELECT d."skuSnapshot", d."variantId", d."deliveredUnits",
       COALESCE(r."requestedUnits", 0) AS "requestedUnits",
       COALESCE(x."receivedOrInspectedUnits", 0) AS "receivedOrInspectedUnits",
       CASE WHEN d."deliveredUnits" = 0 THEN 0
            ELSE ROUND(100.0 * COALESCE(r."requestedUnits", 0) / d."deliveredUnits", 2) END AS "requestedUnitRatePct",
       CASE WHEN d."deliveredUnits" = 0 THEN 0
            ELSE ROUND(100.0 * COALESCE(x."receivedOrInspectedUnits", 0) / d."deliveredUnits", 2) END AS "receivedOrInspectedUnitRatePct"
FROM delivered d
LEFT JOIN requested r ON r."skuSnapshot" = d."skuSnapshot" AND r."variantId" IS NOT DISTINCT FROM d."variantId"
LEFT JOIN received x ON x."skuSnapshot" = d."skuSnapshot" AND x."variantId" IS NOT DISTINCT FROM d."variantId";

CREATE OR REPLACE VIEW "ReturnReasonBySku" AS
SELECT oi."skuSnapshot", oi."variantId",
       COALESCE(ri."reasonCode", rr."reasonCode") AS "reasonCode",
       SUM(ri."quantity")::BIGINT AS "requestedUnits",
       COUNT(DISTINCT rr."id")::BIGINT AS "requestCount"
FROM "ReturnItem" ri
JOIN "ReturnRequest" rr ON rr."id" = ri."returnRequestId"
JOIN "OrderItem" oi ON oi."id" = ri."orderItemId"
WHERE rr."status" <> 'REJECTED'
GROUP BY oi."skuSnapshot", oi."variantId", COALESCE(ri."reasonCode", rr."reasonCode");

REVOKE ALL ON "ReturnRequestedRateBySku" FROM PUBLIC;
REVOKE ALL ON "ReturnReasonBySku" FROM PUBLIC;

-- Shipment line-allocation function and trigger.
CREATE OR REPLACE FUNCTION public.atlasen_enforce_shipment_item_quantity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  ordered_quantity INTEGER;
  allocated_quantity INTEGER;
  shipment_order_id UUID;
  order_item_order_id UUID;
BEGIN
  SELECT "orderId" INTO shipment_order_id
  FROM "Shipment"
  WHERE "id" = NEW."shipmentId";

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Shipment item references an unknown shipment' USING ERRCODE = '23503';
  END IF;

  SELECT "quantity", "orderId" INTO ordered_quantity, order_item_order_id
  FROM "OrderItem"
  WHERE "id" = NEW."orderItemId"
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Shipment item references an unknown order item' USING ERRCODE = '23503';
  END IF;

  IF shipment_order_id IS DISTINCT FROM order_item_order_id THEN
    RAISE EXCEPTION 'Shipment and order item must belong to the same order'
      USING ERRCODE = '23514', CONSTRAINT = 'ShipmentItem_same_order_check';
  END IF;

  SELECT COALESCE(SUM("quantity"), 0)::INTEGER INTO allocated_quantity
  FROM "ShipmentItem"
  WHERE "orderItemId" = NEW."orderItemId"
    AND "id" IS DISTINCT FROM NEW."id";

  IF allocated_quantity + NEW."quantity" > ordered_quantity THEN
    RAISE EXCEPTION 'Total shipment quantity exceeds ordered quantity'
      USING ERRCODE = '23514', CONSTRAINT = 'ShipmentItem_total_quantity_check';
  END IF;

  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS "ShipmentItem_quantity_guard" ON "ShipmentItem";
CREATE TRIGGER "ShipmentItem_quantity_guard"
BEFORE INSERT OR UPDATE OF "shipmentId", "orderItemId", "quantity" ON "ShipmentItem"
FOR EACH ROW EXECUTE FUNCTION public.atlasen_enforce_shipment_item_quantity();
