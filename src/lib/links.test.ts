import { describe, expect, it } from "vitest";
import { generateShortCode, generateManagementToken, hashManagementToken, isActiveLink, parseExpiry, verifyManagementToken } from "./links";

describe("link primitives", () => {
  it("generates an 8-character Base62 code", () => expect(generateShortCode()).toMatch(/^[0-9A-Za-z]{8}$/));
  it("generates verifiable private tokens", () => {
    const token = generateManagementToken();
    expect(verifyManagementToken(token, hashManagementToken(token))).toBe(true);
    expect(verifyManagementToken(`${token}x`, hashManagementToken(token))).toBe(false);
  });
  it("parses supported expiry presets", () => {
    expect(parseExpiry("never")).toBeNull();
    expect(parseExpiry("7d")!.getTime()).toBeGreaterThan(Date.now());
    expect(() => parseExpiry("bad")).toThrow();
  });
  it("recognizes expired and disabled links", () => {
    expect(isActiveLink({ expiresAt: null, disabledAt: null })).toBe(true);
    expect(isActiveLink({ expiresAt: new Date(Date.now() - 1), disabledAt: null })).toBe(false);
    expect(isActiveLink({ expiresAt: null, disabledAt: new Date() })).toBe(false);
  });
});
