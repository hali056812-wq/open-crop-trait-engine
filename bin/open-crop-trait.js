#!/usr/bin/env node
import { estimateCropTraitsFromBands } from "../src/index.js";

function readArg(name) {
  const index = process.argv.indexOf(name);
  if (index === -1) return undefined;
  return process.argv[index + 1];
}

function readNumber(name) {
  const value = readArg(name);
  if (value === undefined) return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new TypeError(`${name} must be a number`);
  }
  return parsed;
}

function usage() {
  return `Usage:
  open-crop-trait --crop Corn --red 0.05 --red-edge 0.15 --nir 0.4

Options:
  --crop       Corn, Soybean, or Wheat
  --red        Red reflectance, comparable to Sentinel-2 B04
  --red-edge   Red-edge reflectance, comparable to Sentinel-2 B05
  --nir        Near-infrared reflectance, comparable to Sentinel-2 B08
  --ndre-slope Optional NDRE trend value
`;
}

try {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log(usage());
    process.exit(0);
  }

  const cropType = readArg("--crop");
  const redMean = readNumber("--red");
  const redEdgeMean = readNumber("--red-edge");
  const nirMean = readNumber("--nir");
  const ndreSlope = readNumber("--ndre-slope");

  if (!cropType || redMean === undefined || redEdgeMean === undefined || nirMean === undefined) {
    console.error(usage());
    process.exit(1);
  }

  const result = estimateCropTraitsFromBands({
    cropType,
    redMean,
    redEdgeMean,
    nirMean,
    ndreSlope
  });

  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
