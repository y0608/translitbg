// Run with: node --test
import assert from "node:assert/strict";
import { test } from "node:test";
import { reverseTransliterate, toCamelCase, toSlug, toSnakeCase, transliterate } from "../js/translit.js";

test("applies official Law on Transliteration rules", () => {
  assert.equal(transliterate("България").text, "Bulgaria");
  assert.equal(transliterate("БЪЛГАРИЯ").text, "BULGARIA");
  assert.equal(transliterate("София").text, "Sofia");
  assert.equal(transliterate("Мария").text, "Maria");
  assert.equal(transliterate("приятел").text, "priyatel");
  assert.equal(transliterate("Велико Търново").text, "Veliko Tarnovo");
  assert.equal(transliterate("Щъркел").text, "Shtarkel");
  assert.equal(transliterate("Гьоте").text, "Gyote");
  assert.equal(transliterate("СОФИЯ").text, "SOFIA");
});

test("reports applied rules accurately", () => {
  const { appliedRules } = transliterate("София, България, Щъркел");
  assert.ok(appliedRules.includes("ia"));
  assert.ok(appliedRules.includes("bulgaria"));
  assert.ok(appliedRules.includes("sht"));
  assert.ok(appliedRules.includes("er_golyam"));
});

test("builds slug, snake_case and camelCase identifiers", () => {
  assert.equal(toSlug("София — град България!"), "sofia-grad-bulgaria");
  assert.equal(toSnakeCase("Щъркелово гнездо"), "shtarkelovo_gnezdo");
  assert.equal(toCamelCase("Технически термини"), "tehnicheskiTermini");
});

test("performs approximate reverse transliteration", () => {
  assert.equal(reverseTransliterate("Sofia, Bulgaria"), "София, България");
  assert.equal(reverseTransliterate("Shtarkel"), "Щаркел");
});
