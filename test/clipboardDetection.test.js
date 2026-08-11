"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  clipboardInfoContainsImage,
} = require("../out/clipboardDetection");

test("detects common macOS clipboard image formats", () => {
  const samples = [
    "«class PNGf», 66276",
    "JPEG picture, 83789, TIFF picture, 1246462",
    "«class AVIF», 43385",
    "GIF picture, 29914",
  ];

  for (const sample of samples) {
    assert.equal(clipboardInfoContainsImage(sample), true, sample);
  }
});

test("does not classify normal text as an image", () => {
  assert.equal(
    clipboardInfoContainsImage("Unicode text, 42, string, 42"),
    false,
  );
});
