import assert from "node:assert/strict";
import test from "node:test";
import {
  SUPPORTED_CROPS,
  calculateIndices,
  estimateCropTraits,
  estimateCropTraitsFromBands
} from "../src/index.js";

test("exports supported crops", () => {
  assert.deepEqual(SUPPORTED_CROPS, ["Corn", "Soybean", "Wheat"]);
});

test("estimates corn traits from red-edge reflectance", () => {
  const result = estimateCropTraits({
    cropType: "Corn",
    redMean: 0.05,
    redEdgeMean: 0.15,
    nirMean: 0.4
  });

  assert.equal(result.cropType, "Corn");
  assert.equal(result.chlorophyllContent, 31.9);
  assert.equal(result.nitrogenMassPercent, 2.6);
  assert.equal(result.nitrogenRisk, "HIGH");
  assert.equal(result.modelConfidence.chlorophyll, 0.769);
});

test("computes NDVI and NDRE", () => {
  const result = calculateIndices({
    cropType: "Soybean",
    redMean: 0.05,
    redEdgeMean: 0.15,
    nirMean: 0.4
  });

  assert.equal(result.ndvi, 0.7778);
  assert.equal(result.ndre, 0.4545);
});

test("returns traits and indices together", () => {
  const result = estimateCropTraitsFromBands({
    cropType: "Wheat",
    redMean: 0.06,
    redEdgeMean: 0.12,
    nirMean: 0.35,
    ndreSlope: -0.02
  });

  assert.equal(result.cropType, "Wheat");
  assert.equal(typeof result.indices.ndvi, "number");
  assert.ok(result.warnings.some((warning) => warning.includes("NDRE slope")));
});

test("rejects unsupported crops instead of silently falling back", () => {
  assert.throws(
    () =>
      estimateCropTraits({
        cropType: "Potato",
        redMean: 0.05,
        redEdgeMean: 0.15,
        nirMean: 0.4
      }),
    /Unsupported cropType/
  );
});

test("rejects invalid reflectance", () => {
  assert.throws(
    () =>
      estimateCropTraits({
        cropType: "Corn",
        redMean: 0.05,
        redEdgeMean: 1.5,
        nirMean: 0.4
      }),
    /0\.\.1/
  );
});
