import assert from "node:assert/strict";
import { test } from "node:test";
import { mapLoginError, mapResetError, mapSignupError, mapVerifyOutcome, requestResetOutcome, validateAuthFields, validateEmailOnly, validateResetPasswords } from "./authForm";

test("valid email + password passes", () => {
  assert.deepEqual(validateAuthFields("user@example.com", "secret"), []);
});
test("empty fields give bilingual required errors per field", () => {
  const e = validateAuthFields("", "");
  assert.equal(e.length, 2);
  assert.ok(e.every((x) => /[؀-ۿ]/.test(x.message.ar) && x.message.en.length > 0));
});
test("invalid email is flagged, password untouched", () => {
  const e = validateAuthFields("not-an-email", "secret");
  assert.equal(e.length, 1); assert.equal(e[0].field, "email");
});
test("login errors never leak account existence or raw server text", () => {
  for (const msg of ["User not found", "Wrong password", "db exploded: secret-token"]) {
    const m = mapLoginError(new Error(msg));
    assert.match(m.en, /Email or password is incorrect/);
    assert.doesNotMatch(m.en + m.ar, /not found|secret-token|db exploded/i);
  }
});
test("unverified-email login error maps to verification copy", () => {
  assert.match(mapLoginError(new Error("Email not verified")).en, /Verify your email/);
});
test("signup duplicate maps to email-taken; unknown maps generic, no raw leak", () => {
  assert.match(mapSignupError(new Error("User already exists")).en, /already exists/);
  const m = mapSignupError(new Error("pg error 23505 internal"));
  assert.match(m.en, /Something went wrong/);
  assert.doesNotMatch(m.en, /23505|internal/);
});

test("request-reset validates email only, bilingual", () => {
  assert.deepEqual(validateEmailOnly("user@example.com"), []);
  assert.equal(validateEmailOnly("")[0].field, "email");
  assert.match(validateEmailOnly("nope")[0].message.en, /valid email/);
  assert.ok(/[\u0600-\u06FF]/.test(validateEmailOnly("nope")[0].message.ar));
});
test("request-reset outcome is identical generic copy (no existence leak)", () => {
  const m = requestResetOutcome();
  assert.match(m.en, /If an account exists/);
  assert.doesNotMatch(m.en + m.ar, /not found|does not exist|sent to/i);
});
test("reset passwords: required + mismatch flagged on confirm field", () => {
  assert.equal(validateResetPasswords("", "").length, 2);
  const e = validateResetPasswords("new-secret-1", "new-secret-2");
  assert.equal(e.length, 1); assert.equal(e[0].field, "confirmPassword");
  assert.match(e[0].message.en, /do not match/);
  assert.deepEqual(validateResetPasswords("new-secret-1", "new-secret-1"), []);
});
test("reset errors map safe: token->expired, password->hint, unknown generic, no raw leak", () => {
  assert.match(mapResetError(new Error("Invalid token abc123")).en, /expired or was already used/);
  assert.match(mapResetError(new Error("Password too weak")).en, /long, unique/);
  const m = mapResetError(new Error("pg error internal host db1"));
  assert.match(m.en, /Something went wrong/);
  assert.doesNotMatch(m.en + m.ar, /abc123|pg error|db1/);
});
test("verify outcome: success, failed result -> expired, raw reason never shown", () => {
  assert.match(mapVerifyOutcome({ success: true }).en, /Email verified/);
  assert.match(mapVerifyOutcome({ success: false }).en, /expired or was already used/);
  const m = mapVerifyOutcome(null, new Error("token row 42 missing"));
  assert.doesNotMatch(m.en + m.ar, /42|row/);
});
test("verify unknown error maps generic bilingual", () => {
  const m = mapVerifyOutcome(null, new Error("socket hang up"));
  assert.match(m.en, /Something went wrong/);
  assert.ok(/[\u0600-\u06FF]/.test(m.ar));
});
