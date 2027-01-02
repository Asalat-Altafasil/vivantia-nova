import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accountLanguageClearOutcome,
  accountLanguageDisplay,
  accountLanguageFromSignupData,
  accountLanguageSaveOutcome,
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

test("settings display shows exact en/ar as the stored account language", () => {
  assert.deepEqual(accountLanguageDisplay("en"), { kind: "set", lang: "en" });
  assert.deepEqual(accountLanguageDisplay("ar"), { kind: "set", lang: "ar" });
});

test("settings display shows null/undefined/invalid as not set, never guessed", () => {
  for (const value of [null, undefined, "", "EN", "arabic", "fr", 1, true, {}, ["ar"]]) {
    assert.deepEqual(accountLanguageDisplay(value), { kind: "not-set" });
  }
});

test("save outcome succeeds only when the returned value matches the request", () => {
  assert.deepEqual(accountLanguageSaveOutcome("ar", { preferredLanguage: "ar" }), {
    ok: true,
    display: { kind: "set", lang: "ar" },
    deviceLanguage: "unchanged",
  });
  for (const result of [{ preferredLanguage: "en" }, { preferredLanguage: null }, {}, null, undefined, "ar"]) {
    assert.deepEqual(accountLanguageSaveOutcome("ar", result), {
      ok: false,
      display: null,
      deviceLanguage: "unchanged",
    });
  }
});

test("clear outcome succeeds only when the returned preferredLanguage is null", () => {
  assert.deepEqual(accountLanguageClearOutcome({ preferredLanguage: null }), {
    ok: true,
    display: { kind: "not-set" },
    deviceLanguage: "unchanged",
  });
  for (const result of [{ preferredLanguage: "ar" }, { preferredLanguage: "en" }, {}, null, undefined, "cleared"]) {
    assert.deepEqual(accountLanguageClearOutcome(result), {
      ok: false,
      display: null,
      deviceLanguage: "unchanged",
    });
  }
});

test("clearing never implies a device-language change", () => {
  assert.equal(accountLanguageClearOutcome({ preferredLanguage: null }).deviceLanguage, "unchanged");
  assert.equal(accountLanguageClearOutcome({ preferredLanguage: "ar" }).deviceLanguage, "unchanged");
});
