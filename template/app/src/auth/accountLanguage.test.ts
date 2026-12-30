import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accountLanguageFromSignupData,
  normalizeAccountLanguage,
  resolveEmailLanguage,
  validatePreferredLanguageUpdate,
} from "./accountLanguage";

test("only exact 'en'/'ar' are valid account languages", () => {
  assert.equal(normalizeAccountLanguage("en"), "en");
  assert.equal(normalizeAccountLanguage("ar"), "ar");
});

test("anything else normalizes to unknown (null), never guessed", () => {
  for (const value of [null, undefined, "", "EN", "AR", "arabic", "fr", 1, true, {}, ["ar"]]) {
    assert.equal(normalizeAccountLanguage(value), null);
  }
});

test("signup data carries the UI language, validated server-side", () => {
  assert.equal(accountLanguageFromSignupData({ preferredLanguage: "ar" }), "ar");
  assert.equal(accountLanguageFromSignupData({ preferredLanguage: "en" }), "en");
});

test("missing/invalid signup language stores unknown, never fails", () => {
  assert.equal(accountLanguageFromSignupData({}), null);
  assert.equal(accountLanguageFromSignupData({ preferredLanguage: "fr" }), null);
  assert.equal(accountLanguageFromSignupData({ preferredLanguage: 42 }), null);
  assert.equal(accountLanguageFromSignupData(null), null);
  assert.equal(accountLanguageFromSignupData(undefined), null);
});

test("valid stored language sends one-language email", () => {
  assert.deepEqual(resolveEmailLanguage("ar"), { mode: "single", lang: "ar" });
  assert.deepEqual(resolveEmailLanguage("en"), { mode: "single", lang: "en" });
});

test("unknown/invalid stored language falls back to bilingual", () => {
  assert.deepEqual(resolveEmailLanguage(null), { mode: "bilingual" });
  assert.deepEqual(resolveEmailLanguage(undefined), { mode: "bilingual" });
  assert.deepEqual(resolveEmailLanguage("AR"), { mode: "bilingual" });
  assert.deepEqual(resolveEmailLanguage("yes"), { mode: "bilingual" });
});

test("settings update accepts exactly en, ar, or null (clear)", () => {
  assert.deepEqual(validatePreferredLanguageUpdate({ language: "en" }), { ok: true, language: "en" });
  assert.deepEqual(validatePreferredLanguageUpdate({ language: "ar" }), { ok: true, language: "ar" });
  assert.deepEqual(validatePreferredLanguageUpdate({ language: null }), { ok: true, language: null });
});

test("settings update rejects invalid or missing language", () => {
  for (const value of [{}, { language: undefined }, { language: "EN" }, { language: "fr" }, { language: 1 }, null, undefined, "ar", ["ar"]]) {
    assert.deepEqual(validatePreferredLanguageUpdate(value), { ok: false });
  }
});

test("settings update rejects any client-supplied target user", () => {
  assert.deepEqual(
    validatePreferredLanguageUpdate({ language: "ar", userId: "someone-else" }),
    { ok: false },
  );
  assert.deepEqual(
    validatePreferredLanguageUpdate({ language: "ar", id: "someone-else" }),
    { ok: false },
  );
});
