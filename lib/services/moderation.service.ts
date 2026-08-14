import { prisma } from "@/lib/prisma";
import { recordSecurityEvent } from "./audit.service";
import { SecuritySeverity } from "@prisma/client";

// Regex patterns to detect illegal contact info sharing (bypassing platform intermediary)
const PHONE_REGEX = /(\+?\d{1,4}[\s-.]?)?(\(?\d{3,5}\)?[\s-.]?)?\d{3,4}[\s-.]?\d{3,4}/g;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const URL_REGEX = /(https?:\/\/|www\.)[^\s]+/gi;
const SOCIAL_REGEX = /(whatsapp|wa\.me|telegram|t\.me|instagram|ig|facebook|fb|twitter|x\.com|tiktok|snapchat|linkedin)[\s:@\/]*[a-zA-Z0-9_.]+/gi;

export interface ModerationResult {
  hasBypassAttempt: boolean;
  sanitizedText: string;
  reasons: string[];
}

export function detectAndSanitizeContactInfo(text: string): ModerationResult {
  let sanitizedText = text;
  const reasons: string[] = [];

  // Check Email
  if (EMAIL_REGEX.test(text)) {
    reasons.push("EMAIL");
    sanitizedText = sanitizedText.replace(EMAIL_REGEX, "[REDACTED EMAIL]");
  }

  // Check Phone
  // Reset regex state
  PHONE_REGEX.lastIndex = 0;
  // Match candidate phone strings longer than 7 digits
  const phoneMatches = text.match(PHONE_REGEX);
  if (phoneMatches) {
    const validPhones = phoneMatches.filter((m) => m.replace(/\D/g, "").length >= 7);
    if (validPhones.length > 0) {
      reasons.push("PHONE_NUMBER");
      validPhones.forEach((p) => {
        sanitizedText = sanitizedText.replace(p, "[REDACTED PHONE]");
      });
    }
  }

  // Check URL
  URL_REGEX.lastIndex = 0;
  if (URL_REGEX.test(text)) {
    reasons.push("URL");
    sanitizedText = sanitizedText.replace(URL_REGEX, "[REDACTED URL]");
  }

  // Check Social Handles
  SOCIAL_REGEX.lastIndex = 0;
  if (SOCIAL_REGEX.test(text)) {
    reasons.push("SOCIAL_HANDLE");
    sanitizedText = sanitizedText.replace(SOCIAL_REGEX, "[REDACTED CONTACT]");
  }

  return {
    hasBypassAttempt: reasons.length > 0,
    sanitizedText,
    reasons,
  };
}

/**
 * Moderates an incoming message before saving to database.
 * If contact info is detected, sanitizes the body, creates MessageModeration, and logs SecurityEvent.
 */
export async function moderateAndProcessMessage(params: {
  messageId: string;
  originalBody: string;
  senderUserId: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<{ sanitizedBody: string; isSanitized: boolean }> {
  const mod = detectAndSanitizeContactInfo(params.originalBody);

  if (mod.hasBypassAttempt) {
    const flagReason = mod.reasons.join(", ");

    // Create MessageModeration record
    await prisma.messageModeration.create({
      data: {
        messageId: params.messageId,
        flagReason,
        originalBody: params.originalBody,
        sanitizedBody: mod.sanitizedText,
        actionTaken: "SANITIZED",
      },
    });

    // Record Security Event for Intermediary Bypass Attempt
    await recordSecurityEvent({
      userId: params.senderUserId,
      eventType: "CONTACT_BYPASS_ATTEMPT",
      severity: SecuritySeverity.HIGH,
      detailsJson: {
        messageId: params.messageId,
        flagReasons: mod.reasons,
        originalBodySample: params.originalBody.substring(0, 100),
      },
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });

    return { sanitizedBody: mod.sanitizedText, isSanitized: true };
  }

  return { sanitizedBody: params.originalBody, isSanitized: false };
}
