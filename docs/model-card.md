# Model Card

## Model Name

Open Crop Trait Engine, v0.1.0

## Intended Use

Estimate crop trait signals from red-edge reflectance for educational,
research, prototyping, open-science, and sustainability-focused crop monitoring
use.

## Out-of-Scope Use

Do not use this model as the sole basis for:

- Fertilizer application
- Crop insurance decisions
- Financial underwriting
- Regulatory compliance
- Safety-critical agricultural operations

## Supported Crops

- Corn
- Soybean
- Wheat

## Inputs

Reflectance summaries for red, red-edge, and NIR bands. Inputs are expected to
be numeric reflectance values in the 0..1 range.

## Outputs

- Chlorophyll content estimate
- Nitrogen mass percent estimate
- Vmax estimate
- Nitrogen risk category
- NDVI and NDRE
- Basic model confidence values
- Warnings for declining NDRE or elevated nitrogen risk

## Calibration Data

The current release uses synthetic PROSAIL simulations and transparent
linear-regression weights. Private field records, service credentials, and
unpublished datasets are not included.

## Known Weaknesses

- Synthetic simulation does not replace external field validation.
- Estimates can be sensitive to soil background, atmospheric correction, cloud
masking, growth stage, mixed pixels, and canopy closure.
- Nitrogen and Vmax outputs are derived signals and should be treated as lower
confidence than chlorophyll.

## Ethical Notes

This project is intentionally transparent. The goal is to make crop-trait
prediction inspectable rather than hide agricultural decision logic behind a
black-box score. The environmental motivation is to support earlier crop-stress
awareness and more targeted interventions as validation improves, while being
clear that this release is not a substitute for field expertise or lab testing.

## Maintenance Plan

- Keep calibration scripts reproducible.
- Require tests for public API changes.
- Document model limitations in release notes.
- Accept issues for validation results, crop additions, and calibration review.
