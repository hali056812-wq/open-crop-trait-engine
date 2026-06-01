# Open Crop Trait Engine

[![CI](https://github.com/hali056812-wq/open-crop-trait-engine/actions/workflows/ci.yml/badge.svg)](https://github.com/hali056812-wq/open-crop-trait-engine/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Open Crop Trait Engine is a small, auditable crop-trait prediction library for
estimating chlorophyll, nitrogen risk, and photosynthetic capacity from
red-edge reflectance. It is designed for students, researchers, and builders
who want a transparent alternative to black-box crop health scores and a more
accessible path toward sustainable crop monitoring.

The current release supports corn, soybean, and wheat. It uses Sentinel-2-style
band inputs:

- Red reflectance, B04
- Red-edge reflectance, B05 at approximately 705 nm
- Near-infrared reflectance, B08

Try the browser demo:

- https://hali056812-wq.github.io/open-crop-trait-engine/

## Why This Exists

Farmers are being asked to grow more food while dealing with higher input costs,
weather stress, soil pressure, and environmental concerns like fertilizer
runoff. Better crop monitoring should not only belong to large companies with
closed systems. This project is a student-built open baseline for turning
satellite-style reflectance into inspectable crop-trait signals.

Most crop dashboards show a vegetation index and stop there. Open Crop Trait
Engine turns basic reflectance inputs into explicit trait estimates with:

- A documented model equation
- Published model weights
- A reproducible calibration script
- Tests for the public API
- A model card that states limits and failure modes

This is not a replacement for lab tissue testing or agronomist judgment. It is
an open research implementation meant to make crop-trait reasoning easier to
inspect, critique, and improve. The long-term purpose is practical and
environmental: help people catch crop stress earlier, target interventions more
carefully, and reduce avoidable waste as the model becomes better validated.

## Install

```bash
npm install open-crop-trait-engine
```

For local development:

```bash
npm install
npm test
npm run demo
npm run benchmark
```

The package has no runtime npm dependencies.

## Usage

```js
import { estimateCropTraitsFromBands } from "open-crop-trait-engine";

const result = estimateCropTraitsFromBands({
  cropType: "Corn",
  redMean: 0.05,
  redEdgeMean: 0.15,
  nirMean: 0.4,
  ndreSlope: 0
});

console.log(result);
```

Example output:

```json
{
  "cropType": "Corn",
  "chlorophyllContent": 31.9,
  "nitrogenMassPercent": 2.6,
  "vmax": 47.9,
  "nitrogenRisk": "HIGH",
  "modelConfidence": {
    "chlorophyll": 0.769,
    "nitrogen": 0.69,
    "vmax": 0.4
  },
  "warnings": ["Corn nitrogen deficiency risk is elevated."],
  "indices": {
    "ndvi": 0.7778,
    "ndre": 0.4545
  }
}
```

## Scientific Approach

The core model estimates chlorophyll as:

```text
chlorophyll = slope * red_edge_reflectance + intercept
```

The crop-specific slope, intercept, and R2 values are stored in
`models/crop_model_weights.json`. The calibration script uses PROSAIL radiative
transfer simulations to generate synthetic canopy states and fit transparent
linear models against Sentinel-2 B05-style red-edge reflectance.

Nitrogen and Vmax are currently derived from chlorophyll with conservative
crop-specific scaling rules. Those derived estimates are intentionally labeled
with lower confidence than chlorophyll.

Read:

- `docs/methodology.md`
- `docs/model-card.md`
- `docs/validation.md`
- `docs/openai-codex-oss-application.md`

## Public API

- `estimateCropTraits(input)`
- `estimateCropTraitsFromBands(input)`
- `calculateIndices(input)`
- `SUPPORTED_CROPS`

## CLI

```bash
npm run cli
```

Or, after installing globally:

```bash
open-crop-trait --crop Corn --red 0.05 --red-edge 0.15 --nir 0.4
```

Supported crops:

- Corn
- Soybean
- Wheat

## Benchmark

```bash
npm run benchmark
```

The benchmark uses synthetic regression cases in
`benchmarks/validation-cases.json`. It verifies deterministic behavior across
crops, risk levels, vegetation indices, confidence values, and warnings.

This benchmark is not independent field validation. The next scientific goal is
to add licensed public validation data.

## Boundaries

This repository is scoped to the public research engine. It deliberately
excludes:

- Private field boundaries
- Service credentials and deployment configuration
- User or tester data
- Production URLs
- Raw datasets whose redistribution terms have not been confirmed

## Roadmap

- Add independent validation datasets with explicit licenses
- Add confidence intervals by crop and growth stage
- Add more crop types after calibration review
- Add optional Python package interface
- Publish npm package after API review

## License

MIT
