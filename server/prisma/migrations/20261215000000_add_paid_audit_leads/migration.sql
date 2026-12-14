CREATE TABLE "AuditLead" (
  "id" TEXT NOT NULL, "submissionId" TEXT NOT NULL, "fullName" TEXT NOT NULL, "email" TEXT NOT NULL,
  "websiteUrl" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "landingPage" TEXT NOT NULL DEFAULT '/free-website-audit', "referrer" TEXT,
  "utmSource" TEXT, "utmMedium" TEXT, "utmCampaign" TEXT, "utmContent" TEXT, "utmTerm" TEXT,
  "placement" TEXT, "fbclid" TEXT, "consent" BOOLEAN NOT NULL DEFAULT false, "status" TEXT NOT NULL DEFAULT 'new',
  CONSTRAINT "AuditLead_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AuditLead_submissionId_key" ON "AuditLead"("submissionId");
ALTER TABLE "AuditLead" ADD COLUMN "campaignId" TEXT, ADD COLUMN "adsetId" TEXT, ADD COLUMN "adId" TEXT;
CREATE TABLE "AuditNotification" (
  "id" TEXT NOT NULL, "leadId" TEXT NOT NULL, "attempts" INTEGER NOT NULL DEFAULT 0,
  "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "sentAt" TIMESTAMP(3),
  "leaseUntil" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditNotification_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AuditNotification_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "AuditLead"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AuditNotification_leadId_key" ON "AuditNotification"("leadId");
CREATE INDEX "AuditNotification_sentAt_nextAttemptAt_idx" ON "AuditNotification"("sentAt", "nextAttemptAt");
