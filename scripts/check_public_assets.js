import { readFileSync } from "node:fs";

function readJson(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
}

const packageJson = readJson("../package.json");
const sourceWeights = readJson("../models/crop_model_weights.json");
const publicWeights = readJson("../docs/crop_model_weights.json");
const pageHtml = readFileSync(new URL("../docs/index.html", import.meta.url), "utf8");
const demoJs = readFileSync(new URL("../docs/demo.js", import.meta.url), "utf8");

if (JSON.stringify(sourceWeights) !== JSON.stringify(publicWeights)) {
  throw new Error("docs/crop_model_weights.json is not in sync with models/crop_model_weights.json");
}

if (!pageHtml.includes("Open Crop Trait Engine")) {
  throw new Error("docs/index.html is missing the project name");
}

if (!demoJs.includes("estimateCropTraitsFromBands")) {
  throw new Error("docs/demo.js is missing the public demo estimator");
}

const placeholderOwner = ["REPLACE", "WITH", "USERNAME"].join("_");

if (JSON.stringify(packageJson).includes(placeholderOwner)) {
  throw new Error("package.json still contains a placeholder GitHub URL");
}

console.log("Public demo assets are present and model weights are synchronized.");
