import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dirForLang,
  isLang,
  langFromSearch,
  nextLang,
  resolveLang,
  searchWithLang,
} from "./langPreference";

test("explicit ?lang= wins over the stored device choice", () => {
  assert.equal(resolveLang({ search: "?lang=ar", stored: "en" }), "ar");
  assert.equal(resolveLang({ search: "?lang=en", stored: "ar" }), "en");
});

test("stored device choice is used when the URL says nothing", () => {
  assert.equal(resolveLang({ search: "", stored: "ar" }), "ar");
  assert.equal(resolveLang({ search: "?token=abc", stored: "ar" }), "ar");
  assert.equal(resolveLang({ stored: "en" }), "en");
});

test("defaults to English with no URL or stored choice", () => {
  assert.equal(resolveLang({}), "en");
  assert.equal(resolveLang({ search: null, stored: null }), "en");
});

test("invalid values are ignored, never trusted", () => {
  assert.equal(resolveLang({ search: "?lang=fr", stored: "ar" }), "ar");
  assert.equal(resolveLang({ search: "?lang=AR", stored: "yes" }), "en");
  assert.equal(langFromSearch("?lang="), null);
  assert.equal(isLang("ar"), true);
  assert.equal(isLang("arabic"), false);
  assert.equal(isLang(undefined), false);
});

test("toggle flips between the two languages", () => {
  assert.equal(nextLang("en"), "ar");
  assert.equal(nextLang("ar"), "en");
});

test("direction follows language", () => {
  assert.equal(dirForLang("ar"), "rtl");
  assert.equal(dirForLang("en"), "ltr");
});

test("rewriting lang preserves other query params (tokens survive)", () => {
  assert.equal(
    searchWithLang("?token=abc123&lang=en", "ar"),
    "?token=abc123&lang=ar",
  );
  assert.equal(searchWithLang("?token=abc123", "ar"), "?token=abc123&lang=ar");
  assert.equal(searchWithLang("", "en"), "?lang=en");
});
