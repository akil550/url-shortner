import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { prisma } from "@/src/lib/prisma";

export const EXPIRY_DURATIONS: Record<string, number | null> = {
  never: null,
  "1h": 60 * 60 * 1000,
  "1d": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
};

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

export function generateShortCode(length = 8): string {
  const bytes = randomBytes(length);
  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("");
}

export function generateManagementToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashManagementToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function verifyManagementToken(token: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashManagementToken(token), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function parseExpiry(expiry: string | undefined): Date | null {
  const duration = EXPIRY_DURATIONS[expiry ?? "never"];
  if (duration === undefined) throw new Error("Unsupported expiry preset");
  return duration === null ? null : new Date(Date.now() + duration);
}

export function isActiveLink(link: { expiresAt: Date | null; disabledAt: Date | null }): boolean {
  return !link.disabledAt && (!link.expiresAt || link.expiresAt > new Date());
}

export async function createLink(destinationUrl: string, expiresAt: Date | null) {
  const managementToken = generateManagementToken();
  const managementTokenHash = hashManagementToken(managementToken);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const link = await prisma.link.create({
        data: {
          shortCode: generateShortCode(),
          destinationUrl,
          managementTokenHash,
          expiresAt,
        },
      });
      return { link, managementToken };
    } catch (error) {
      if (attempt === 4) throw error;
    }
  }

  throw new Error("Could not create link");
}
