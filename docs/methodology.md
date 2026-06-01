# Methodology

## Inputs

The public engine accepts reflectance summaries that can be produced from
Sentinel-2-like imagery or from a downstream preprocessing pipeline:

- `redMean`: red band reflectance, comparable to Sentinel-2 B04
- `redEdgeMean`: red-edge reflectance, comparable to Sentinel-2 B05
- `nirMean`: near-infrared reflectance, comparable to Sentinel-2 B08
- `ndreSlope`: optional recent trend signal

The library does not fetch satellite imagery. It only estimates traits from
already-prepared reflectance values.

## Calibration

The current chlorophyll models were calibrated with synthetic canopy simulations
using the PROSAIL radiative transfer model. For each supported crop, the
calibration script varies:

- Leaf structure parameter
- Chlorophyll content
- Leaf area index
- Leaf water content
- Dry matter
- Soil brightness/moisture proxy
- Solar zenith angle

It then extracts the simulated reflectance value at 705 nm, corresponding to a
Sentinel-2 B05-style red-edge band, and fits:

```text
chlorophyll = slope * red_edge_reflectance + intercept
```

Current model weights:

| Crop | R2 |
| --- | ---: |
| Corn | 0.769 |
| Soybean | 0.813 |
| Wheat | 0.773 |

## Derived Traits

Nitrogen mass percent and Vmax are derived from chlorophyll with crop-specific
scaling rules. These values are useful as research signals, not as field-ready
fertility prescriptions.

## Why Red Edge

Red-edge reflectance is sensitive to chlorophyll and canopy structure, and it is
commonly used in crop stress and nitrogen studies. This project uses it because
it gives a simple, inspectable bridge from spectral measurement to biological
trait estimate.

## Limitations

- Synthetic calibration is not the same as field validation.
- Canopy geometry, growth stage, atmosphere, soil background, and sensor quality
can move estimates.
- Nitrogen and Vmax estimates have lower confidence than chlorophyll.
- The model should not be used as the sole basis for fertilization, irrigation,
insurance, lending, or safety decisions.

## Reproducibility

Run:

```bash
python scripts/calibrate_multi_crop.py --simulations 10000 --seed 42
```

The script writes `models/crop_model_weights.json`.
