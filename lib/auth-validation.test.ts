import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  normalizeRegCode,
  normalizeUsername,
  safeNextPath,
  validateCaptcha,
  validateConfirmPassword,
  validatePassword,
  validateRegCode,
  validateUsername,
} from "./auth-validation.ts";

describe("auth-validation", () => {
  it("normalizes and validates username", () => {
    assert.equal(normalizeUsername("  Player_01 "), "player_01");
    assert.equal(validateUsername("player_01"), null);
    assert.equal(validateUsername("abcd"), null);
    assert.ok(validateUsername("abc"));
    assert.ok(validateUsername("a-b_c"));
    assert.ok(validateUsername("has space"));
    assert.ok(validateUsername("a".repeat(21)));
  });

  it("validates password length and username inequality", () => {
    assert.equal(validatePassword("secret1", "player01"), null);
    assert.ok(validatePassword("12345", "player01"));
    assert.ok(validatePassword("a".repeat(65), "player01"));
    assert.ok(validatePassword("Player01", "player01"));
    assert.ok(validatePassword("PLAYER01", " player01 "));
  });

  it("validates password confirmation", () => {
    assert.equal(validateConfirmPassword("secret1", "secret1"), null);
    assert.ok(validateConfirmPassword("secret1", "secret2"));
    assert.ok(validateConfirmPassword("secret1", ""));
  });

  it("validates registration code only when required", () => {
    assert.equal(normalizeRegCode("  abcd-1234 "), "ABCD-1234");
    assert.equal(validateRegCode("", false), null);
    assert.equal(validateRegCode("bad", false), null);
    assert.equal(validateRegCode("abcd-1234", true), null);
    assert.ok(validateRegCode("", true));
    assert.ok(validateRegCode("ab-1", true));
    assert.ok(validateRegCode("abc_1234", true));
    assert.ok(validateRegCode("A".repeat(33), true));
  });

  it("validates 4-digit captcha", () => {
    assert.equal(validateCaptcha("0429"), null);
    assert.ok(validateCaptcha("042"));
    assert.ok(validateCaptcha("04291"));
    assert.ok(validateCaptcha("04a9"));
  });

  it("allows only safe internal paths in safeNextPath", () => {
    assert.equal(safeNextPath("/diem-danh"), "/diem-danh");
    assert.equal(safeNextPath("/bao-loi?tab=1"), "/bao-loi?tab=1");
    assert.equal(safeNextPath("//evil.com"), "/");
    assert.equal(safeNextPath("https://evil.com"), "/");
    assert.equal(safeNextPath("/\\evil.com"), "/");
    assert.equal(safeNextPath("javascript:alert(1)"), "/");
    assert.equal(safeNextPath(""), "/");
    assert.equal(safeNextPath(null), "/");
    assert.equal(safeNextPath(undefined, "/diem-danh"), "/diem-danh");
  });
});
