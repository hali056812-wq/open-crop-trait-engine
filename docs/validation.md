# Validation Status

This project currently has two validation layers:

1. Unit tests for public API behavior.
2. A synthetic regression benchmark in `benchmarks/validation-cases.json`.

The benchmark is useful because it makes outputs reproducible across releases,
but it is not independent field validation. It uses hand-picked reflectance
inputs and expected outputs generated from the public model weights.

## Current Benchmark

Run:

```bash
npm run benchmark
```

The benchmark checks:

- Supported crop routing
- Chlorophyll output
- Derived nitrogen percentage
- Derived Vmax
- Nitrogen risk classification
- NDVI and NDRE calculations
- Warning behavior

## Needed Next

The strongest next scientific improvement is an independent validation dataset
with explicit redistribution rights. A good contribution should include:

- Crop type
- Growth stage or approximate date
- Red, red-edge, and NIR reflectance bands
- Field or lab chlorophyll measurement, when available
- Tissue nitrogen measurement, when available
- License or data-use terms
- Citation or source notes

Private field boundaries, grower-identifying records, and unlicensed datasets
should not be submitted.
