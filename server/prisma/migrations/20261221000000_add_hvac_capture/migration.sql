ALTER TABLE "AuditLead" ADD COLUMN "phone" TEXT,
ADD COLUMN "smsConsent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "smsConsentAt" TIMESTAMP(3),
ADD COLUMN "smsConsentVersion" TEXT,
ADD COLUMN "smsConsentSource" TEXT,
ADD COLUMN "advertisingAngle" TEXT,
ADD COLUMN "smsDeliveryStatus" TEXT NOT NULL DEFAULT 'not_requested',
ADD COLUMN "sheetsSyncStatus" TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN "sheetsRevision" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "sheetsSyncedRevision" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "appointmentStatus" TEXT NOT NULL DEFAULT 'not_booked';
CREATE TABLE "HvacNotificationJob" (
  "id" TEXT NOT NULL, "leadId" TEXT NOT NULL, "kind" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending', "attempts" INTEGER NOT NULL DEFAULT 0,
  "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "leaseUntil" TIMESTAMP(3), "claimToken" TEXT, "lastErrorCode" TEXT, "providerMessageId" TEXT,
  "providerDeliveryStatus" TEXT,
  "providerStatusUpdatedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HvacNotificationJob_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "HvacNotificationJob_leadId_kind_key" ON "HvacNotificationJob"("leadId", "kind");
CREATE INDEX "HvacNotificationJob_status_nextAttemptAt_idx" ON "HvacNotificationJob"("status", "nextAttemptAt");
ALTER TABLE "HvacNotificationJob" ADD CONSTRAINT "HvacNotificationJob_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "AuditLead"("id") ON DELETE CASCADE ON UPDATE CASCADE;


CREATE TABLE "HvacSmsOptOut" (
  "phone" TEXT NOT NULL,
  "optedOutAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "source" TEXT NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "HvacSmsOptOut_pkey" PRIMARY KEY ("phone")
);

CREATE TABLE "HvacBooking" (
  "id" TEXT NOT NULL,
  "leadId" TEXT NOT NULL,
  "providerBookingId" TEXT NOT NULL,
  "previousBookingId" TEXT,
  "status" TEXT NOT NULL,
  "appointmentAt" TIMESTAMP(3),
  "lastEventAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "HvacBooking_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "HvacBooking_providerBookingId_key"
ON "HvacBooking"("providerBookingId");

CREATE INDEX "HvacBooking_leadId_status_idx"
ON "HvacBooking"("leadId", "status");

ALTER TABLE "HvacBooking"
ADD CONSTRAINT "HvacBooking_leadId_fkey"
FOREIGN KEY ("leadId") REFERENCES "AuditLead"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "HvacWebhookEvent" (
  "id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerEventId" TEXT NOT NULL,
  "payloadHash" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'received',
  "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "processedAt" TIMESTAMP(3),
  "lastErrorCode" TEXT,
  CONSTRAINT "HvacWebhookEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "HvacWebhookEvent_provider_providerEventId_key"
ON "HvacWebhookEvent"("provider", "providerEventId");

CREATE INDEX "HvacWebhookEvent_status_receivedAt_idx"
ON "HvacWebhookEvent"("status", "receivedAt");

CREATE UNIQUE INDEX "HvacNotificationJob_providerMessageId_key"
ON "HvacNotificationJob"("providerMessageId");
