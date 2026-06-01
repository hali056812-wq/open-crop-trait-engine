import { readFileSync } from "node:fs";
import { estimateCropTraitsFromBands } from "../src/index.js";

const benchmarkUrl = new URL("../benchmarks/validation-cases.json", import.meta.url);
const fixture = JSON.parse(readFileSync(benchmarkUrl, "utf8"));

function assertClose(caseId, path, actual, expected, tolerance) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(
      `${caseId} ${path}: expected ${expected} +/- ${tolerance}, received ${actual}`
    );
  }
}

function assertEqual(caseId, path, actual, expected) {
  if (actual !== expected) {
    throw new Error(`${caseId} ${path}: expected ${expected}, received ${actual}`);
  }
}

function assertWarnings(caseId, actual, expected) {
  if (actual.length !== expected.length) {
    throw new Error(
      `${caseId} warnings: expected ${expected.length}, received ${actual.length}`
    );
  }

  for (let index = 0; index < expected.length; index += 1) {
    assertEqual(caseId, `warnings[${index}]`, actual[index], expected[index]);
  }
}

const rows = [];

for (const benchmarkCase of fixture.cases) {
  const actual = estimateCropTraitsFromBands(benchmarkCase.input);
  const expected = benchmarkCase.expected;
  const tolerances = fixture.tolerances;

  assertEqual(benchmarkCase.id, "cropType", actual.cropType, expected.cropType);
  assertEqual(benchmarkCase.id, "nitrogenRisk", actual.nitrogenRisk, expected.nitrogenRisk);
  assertClose(
    benchmarkCase.id,
    "chlorophyllContent",
    actual.chlorophyllContent,
    expected.chlorophyllContent,
    tolerances.chlorophyllContent
  );
  assertClose(
    benchmarkCase.id,
    "nitrogenMassPercent",
    actual.nitrogenMassPercent,
    expected.nitrogenMassPercent,
    tolerances.nitrogenMassPercent
  );
  assertClose(benchmarkCase.id, "vmax", actual.vmax, expected.vmax, tolerances.vmax);
  assertClose(
    benchmarkCase.id,
    "indices.ndvi",
    actual.indices.ndvi,
    expected.indices.ndvi,
    tolerances.ndvi
  );
  assertClose(
    benchmarkCase.id,
    "indices.ndre",
    actual.indices.ndre,
    expected.indices.ndre,
    tolerances.ndre
  );
  assertClose(
    benchmarkCase.id,
    "modelConfidence.chlorophyll",
    actual.modelConfidence.chlorophyll,
    expected.modelConfidence.chlorophyll,
    tolerances.modelConfidence
  );
  assertClose(
    benchmarkCase.id,
    "modelConfidence.nitrogen",
    actual.modelConfidence.nitrogen,
    expected.modelConfidence.nitrogen,
    tolerances.modelConfidence
  );
  assertClose(
    benchmarkCase.id,
    "modelConfidence.vmax",
    actual.modelConfidence.vmax,
    expected.modelConfidence.vmax,
    tolerances.modelConfidence
  );
  assertWarnings(benchmarkCase.id, actual.warnings, expected.warnings);

  rows.push({
    case: benchmarkCase.id,
    crop: actual.cropType,
    chlorophyll: actual.chlorophyllContent,
    nitrogen: actual.nitrogenMassPercent,
    risk: actual.nitrogenRisk,
    ndvi: actual.indices.ndvi,
    ndre: actual.indices.ndre
  });
}

console.table(rows);
console.log(`${fixture.cases.length} benchmark cases passed.`);
console.log(`Limit: ${fixture.metadata.importantLimit}`);
