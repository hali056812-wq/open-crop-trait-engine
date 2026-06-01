import { readFileSync } from "node:fs";

const weightsUrl = new URL("../models/crop_model_weights.json", import.meta.url);
const cropWeights = JSON.parse(readFileSync(weightsUrl, "utf8"));

export const SUPPORTED_CROPS = Object.freeze(Object.keys(cropWeights));

const NITROGEN_RULES = Object.freeze({
  Corn: { slope: 0.05, intercept: 1.0, vmaxScale: 1.5 },
  Soybean: { slope: 0.06, intercept: 1.2, vmaxScale: 1.6 },
  Wheat: { slope: 0.045, intercept: 0.8, vmaxScale: 1.3 }
});

function assertFiniteNumber(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`);
  }
}

function round(value, digits) {
  return Number(value.toFixed(digits));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function resolveCrop(cropType) {
  if (typeof cropType !== "string" || !cropType.trim()) {
    throw new TypeError("cropType must be a non-empty string");
  }

  const normalized = cropType.trim();
  if (!cropWeights[normalized]) {
    throw new RangeError(
      `Unsupported cropType "${cropType}". Supported crops: ${SUPPORTED_CROPS.join(", ")}`
    );
  }

  return normalized;
}

function riskFromNitrogen(nitrogenMassPercent) {
  if (nitrogenMassPercent < 2.0) return "CRITICAL";
  if (nitrogenMassPercent < 2.8) return "HIGH";
  if (nitrogenMassPercent < 3.3) return "MEDIUM";
  return "LOW";
}

export function calculateIndices(input) {
  assertFiniteNumber("redMean", input.redMean);
  assertFiniteNumber("redEdgeMean", input.redEdgeMean);
  assertFiniteNumber("nirMean", input.nirMean);

  const redDenominator = input.nirMean + input.redMean;
  const redEdgeDenominator = input.nirMean + input.redEdgeMean;

  return {
    ndvi: redDenominator === 0 ? null : round((input.nirMean - input.redMean) / redDenominator, 4),
    ndre:
      redEdgeDenominator === 0
        ? null
        : round((input.nirMean - input.redEdgeMean) / redEdgeDenominator, 4)
  };
}

export function estimateCropTraits(input) {
  const cropType = resolveCrop(input.cropType);
  assertFiniteNumber("redEdgeMean", input.redEdgeMean);

  if (input.redEdgeMean < 0 || input.redEdgeMean > 1) {
    throw new RangeError("redEdgeMean should be reflectance in the 0..1 range");
  }

  const weights = cropWeights[cropType];
  const nitrogenRule = NITROGEN_RULES[cropType];

  const chlorophyllContent = clamp(
    weights.slope * input.redEdgeMean + weights.intercept,
    0,
    100
  );

  const nitrogenMassPercent =
    nitrogenRule.slope * chlorophyllContent + nitrogenRule.intercept;
  const vmax = nitrogenRule.vmaxScale * chlorophyllContent;
  const nitrogenRisk = riskFromNitrogen(nitrogenMassPercent);
  const warnings = [];

  if (typeof input.ndreSlope === "number" && input.ndreSlope < -0.01) {
    warnings.push(`Rapid ${cropType} health decline signal from negative NDRE slope.`);
  }

  if (nitrogenMassPercent < 2.8) {
    warnings.push(`${cropType} nitrogen deficiency risk is elevated.`);
  }

  return {
    cropType,
    chlorophyllContent: round(chlorophyllContent, 1),
    nitrogenMassPercent: round(nitrogenMassPercent, 2),
    vmax: round(vmax, 1),
    nitrogenRisk,
    modelConfidence: {
      chlorophyll: round(weights.r2, 3),
      nitrogen: 0.69,
      vmax: 0.4
    },
    warnings
  };
}

export function estimateCropTraitsFromBands(input) {
  const indices = calculateIndices(input);
  const traits = estimateCropTraits(input);

  return {
    ...traits,
    indices
  };
}
